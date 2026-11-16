import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { randomUUID } from 'crypto';

const isDev = process.env.NODE_ENV !== 'production';

/* ─── Content-Security-Policy (must match next.config.ts) ─── */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' https://fonts.gstatic.com",
  ["connect-src 'self'", 'https://api.stripe.com'].join(' '),
  "media-src 'self' blob:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/* ─── Route Protection ─── */
const protectedPaths = ['/dashboard', '/admin'];
const authPaths = ['/login', '/signup'];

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

  /* 1. Block path traversal */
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
