import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

/**
 * Optional server-side gate for the voice agent.
 *
 * REALITY (documented honestly):
 * - The browser SDK (@vapi-ai/web) connects with the PUBLIC key
 *   (NEXT_PUBLIC_VAPI_PUBLIC_KEY) directly from voice-agent.tsx and does not
 *   call this route today.
 * - This endpoint remains as a rate-limited server-side hook for a future
 *   session-token flow. It never exposes VAPI_API_KEY, which is server-only.
 * - If the Vapi assistant is not configured, the route returns 503.
 */

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'vapi:session', 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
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
    const res = await fetch('https://api.vapi.ai/conversation', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assistantId }),
    });

    if (!res.ok) {
      const status = res.status;
      console.error(`Vapi session creation failed with status ${status}`);
      return NextResponse.json(
        { error: 'Failed to start voice session' },
        { status: 502 },
      );
    }

    // Return only non-sensitive values. The secret key never leaves the server.
    return NextResponse.json({
      assistantId,
      mode: 'public-key',
    });
  } catch {
    console.error('Vapi proxy error');
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
