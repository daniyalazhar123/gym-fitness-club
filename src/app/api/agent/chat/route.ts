import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

/**
 * Next.js proxy route → FastAPI RAG backend.
 *
 * Why a proxy?
 * - Hides the FastAPI origin (no CORS, no exposed backend URL)
 * - Centralizes rate limiting, validation, and error mapping
 * - Allows deployment-time configuration of the backend URL
 *
 * Upstream contract (FastAPI /api/v1/agent/chat):
 *   POST { query: string (≤500), tenant_slug?: string (≤100, default "default") }
 *   → { status, answer, sources: string[], confidence }
 */

const BACKEND_URL = process.env.BACKEND_API_URL;
const UPSTREAM_PATH = '/api/v1/agent/chat';

export async function POST(request: NextRequest) {
  const backendUrl = BACKEND_URL;
  const backendKey = process.env.BACKEND_API_KEY;
  if (!backendUrl || !backendKey) {
    return NextResponse.json(
      { error: 'Assistant is not configured' },
      { status: 503 },
    );
  }

  // 1. Rate limit (Postgres-backed, shared across serverless instances)
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'agent:chat', 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: rl.unavailable ? 'Assistant temporarily unavailable' : 'Too many requests' },
      { status: rl.unavailable ? 503 : 429, headers: { 'Retry-After': '60' } },
    );
  }

  // 2. Size guard
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength) > 10000) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413 });
  }

  // 3. Parse + validate input
  let body: { query?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const query = typeof body.query === 'string' ? body.query.trim() : '';
  if (!query) {
    return NextResponse.json({ error: 'query is required' }, { status: 400 });
  }
  if (query.length > 500) {
    return NextResponse.json({ error: 'query exceeds 500 chars' }, { status: 400 });
  }

  // 4. Forward to FastAPI with timeout (RAG needs ~5s for embed + retrieve + generate)
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const upstream = await fetch(`${backendUrl}${UPSTREAM_PATH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': backendKey,
      },
      body: JSON.stringify({ query }),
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

    // 5. Normalize shape to what the frontend expects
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

export async function GET() {
  return NextResponse.json({ status: 'ok', proxy: '/api/agent/chat' });
}
