import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { randomUUID } from 'crypto';

const isDev = process.env.NODE_ENV !== 'production';

/* ─── Content-Security-Policy (must match next.config.ts) ─── */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://vapi.ai`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' https://fonts.gstatic.com",
  [
    "connect-src 'self'",
    'https://api.cohere.ai',
    'https://api.groq.com',
    'https://api.vapi.ai',
    'wss://*.vapi.ai',
    'https://omnidim.io',
    'wss://*.omnidim.io',
    'https://api.omnidim.io',
  ].join(' '),
  "media-src 'self' blob: https://*.vapi.ai https://*.omnidim.io",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/* ─── Route Protection ─── */
const protectedPaths = ['/dashboard'];
const authPaths = ['/login', '/signup'];

/* ─── In-memory rate-limit (per IP, proxy-level) ─── */
const rlStore = new Map<string, { count: number; reset: number }>();

function checkRateLimit(ip: string, limit = 200, windowMs = 60_000): boolean {
  const now = Date.now();
  const key = `px:${ip}`;
  const entry = rlStore.get(key);
  if (!entry || now > entry.reset) {
    rlStore.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

/* ─── Path sanitization ─── */
function sanitizePath(pathname: string): string {
  if (
    pathname.includes('\0') ||
    pathname.includes('%00') ||
    pathname.includes('..') ||
    pathname.includes('%2e%2e')
  ) {
    return '/404';
  }
  return pathname;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  /* 1. Rate-limit */
  if (!checkRateLimit(ip)) {
    return new NextResponse('Too Many Requests', {
      status: 429,
      headers: { 'Retry-After': '60' },
    });
  }

  /* 2. Block path traversal */
  const safePath = sanitizePath(pathname);
  if (safePath !== pathname) {
    return NextResponse.redirect(new URL(safePath, request.url));
  }

  /* 3. Auth guard */
  const sessionCookie =
    getSessionCookie(request) ||
    request.cookies.get('better-auth.session_token')?.value;

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAuthPath = authPaths.some((p) => pathname.startsWith(p));

  if (isProtected && !sessionCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPath && sessionCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  /* 4. Request correlation ID */
  const requestId = request.headers.get('x-request-id') || randomUUID();

  /* 5. Security headers */
  const response = NextResponse.next();
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  );
  response.headers.set('Content-Security-Policy', CSP);
  // HSTS only in production — would break http://localhost dev servers
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload',
    );
  }
  response.headers.delete('X-Powered-By');
  response.headers.delete('Server');

  return response;
}

export const config = {
  matcher: ['/((?!_next|api/|favicon.ico|images|.*\\.).*)'],
};
