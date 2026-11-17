import type { NextRequest } from 'next/server';
import { createHash } from 'crypto';

/**
 * Resolve a client identity for rate limiting and audit logs.
 *
 * REALITY (documented honestly):
 * - When TRUST_PROXY=true (production behind Vercel / Cloud Run / a trusted
 *   reverse proxy), platform-set headers are used:
 *     - Vercel sets `x-real-ip` at the edge; clients cannot spoof it.
 *     - Cloud Run / generic proxies append the real client to
 *       `x-forwarded-for`; the LAST entry is the trustworthy one (earlier
 *       entries can be forged by the client).
 * - Without TRUST_PROXY, headers are NEVER trusted. Identity falls back to:
 *     1. The authenticated session cookie (strong identity, per-user bucket).
 *     2. A coarse anonymous bucket derived from User-Agent + Accept-Language
 *        (weak: shared by similar browsers, but far better than collapsing
 *        ALL anonymous traffic into one global bucket, which lets a single
 *        attacker deny service to every visitor).
 * - Production deployments MUST set TRUST_PROXY=true for real per-IP limits.
 */

const SESSION_COOKIE_NAMES = [
  'aura_fitness.session_token',
  'better-auth.session_token',
] as const;

export function getClientIp(request: NextRequest): string {
  if (process.env.TRUST_PROXY === 'true') {
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp;

    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
      const parts = forwarded
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
      if (parts.length > 0) return parts[parts.length - 1];
    }

    return 'unknown-ip';
  }

  // Untrusted-header environment: identity from session cookie when present.
  for (const name of SESSION_COOKIE_NAMES) {
    const value = request.cookies.get(name)?.value;
    if (value) {
      const hash = createHash('sha256').update(value).digest('hex').slice(0, 32);
      return `session:${hash}`;
    }
  }

  // Coarse anonymous fallback — deterministic across server/client renders.
  const userAgent = request.headers.get('user-agent') ?? 'unknown-ua';
  const language = request.headers.get('accept-language') ?? '';
  const hash = createHash('sha256')
    .update(`${userAgent}|${language}`)
    .digest('hex')
    .slice(0, 32);
  return `anon:${hash}`;
}
