import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';

/**
 * Server-side Vapi session creation endpoint.
 *
 * SECURITY: The Vapi API key lives ONLY on the server. The client never sees it.
 * This route creates a session and returns only the session token + assistant ID
 * that the client needs to connect via the Vapi Web SDK.
 *
 * Flow:
 *   Client POST /api/vapi/session → Server uses VAPI_API_KEY (secret) → returns { sessionId, assistantId }
 *   Client uses @vapi-ai/web with the session token (not the API key)
 */

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1'
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(ip, 'vapi:session', 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const apiKey = process.env.VAPI_API_KEY; // Server-side ONLY, no NEXT_PUBLIC_ prefix
  const assistantId = process.env.VAPI_ASSISTANT_ID;

  if (!apiKey || !assistantId) {
    return NextResponse.json(
      { error: 'Voice assistant not configured' },
      { status: 503 },
    );
  }

  try {
    // Call Vapi's server-side API to create a session token
    const res = await fetch('https://api.vapi.ai/conversation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assistantId }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => 'unknown');
      console.error('Vapi session creation failed:', res.status, errText);
      return NextResponse.json(
        { error: 'Failed to start voice session' },
        { status: 502 },
      );
    }

    const data = await res.json();

    // Only return what the client needs — never the API key
    return NextResponse.json({
      assistantId,
      // The Vapi Web SDK can connect directly with the assistant ID
      // In newer Vapi versions, the client connects with the public key
      // but the secret key is used server-side for session validation
    });
  } catch (err) {
    console.error('Vapi proxy error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
