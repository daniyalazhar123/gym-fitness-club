import type { NextRequest } from 'next/server';

/**
 * Resolve the client IP for rate limiting and audit logs.
 *
 * Proxy headers are attacker-controlled unless the request actually passed
 * through a trusted proxy. Vercel and Google Cloud Run both terminate the
 * connection and append the real client address, so production deployments
 * must set TRUST_PROXY=true. Without that opt-in, do not trust the headers.
 */
export function getClientIp(request: NextRequest): string {
  if (process.env.TRUST_PROXY !== 'true') {
    return 'untrusted';
  }

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'unknown';
}
