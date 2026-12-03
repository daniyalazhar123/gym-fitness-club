import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

const BACKEND_URL = process.env.BACKEND_API_URL;
const UPSTREAM_PATH = '/api/v1/agent/chat';

const agentChatSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, 'query is required')
    .max(500, 'query exceeds 500 chars'),
  tenant_slug: z.string().trim().max(100).optional(),
});

export async function POST(request: NextRequest) {
  const backendUrl = BACKEND_URL;
  const backendKey = process.env.BACKEND_API_KEY;
  if (!backendUrl || !backendKey) {
    return NextResponse.json(
      { error: 'Assistant is not configured' },
      { status: 503 },
    );
  }

  // 1. Rate limit (5/min, Postgres-backed, shared across serverless instances)
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'agent:chat', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: rl.unavailable ? 'Assistant temporarily unavailable' : 'Too many requests' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  // 2. Size guard
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength, 10) > 10000) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413 });
  }

  // 3. Parse + validate input with Zod
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = agentChatSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid chat query' },
      { status: 400 },
    );
  }

  const { query, tenant_slug } = parsed.data;

  // 4. Forward to FastAPI with timeout & X-Forwarded-For client identity
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const upstream = await fetch(`${backendUrl}${UPSTREAM_PATH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': backendKey,
        'X-Forwarded-For': ip,
      },
      body: JSON.stringify({ query, ...(tenant_slug ? { tenant_slug } : {}) }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Assistant temporarily unavailable' },
        { status: upstream.status === 429 ? 429 : 502 },
      );
    }

    const data = await upstream.json();

    const answer = typeof data.answer === 'string' ? data.answer : '';
    const sources = Array.isArray(data.sources)
      ? data.sources.filter((s: unknown) => typeof s === 'string')
      : [];
    const confidence =
      typeof data.confidence === 'number' ? data.confidence : 0;

    return NextResponse.json({
      response: answer.slice(0, 2000),
      sources,
      confidence,
    });
  } catch (err) {
    clearTimeout(timeout);
    const aborted = err instanceof Error && err.name === 'AbortError';
    return NextResponse.json(
      { error: aborted ? 'Assistant timed out' : 'Assistant temporarily unavailable' },
      { status: aborted ? 504 : 502 },
    );
  }
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'agent:chat:get', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }
  return NextResponse.json({ status: 'ok', proxy: '/api/agent/chat' });
}
