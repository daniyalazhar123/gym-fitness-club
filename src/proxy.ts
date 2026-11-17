import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { randomUUID } from 'crypto';

/* ─── Route Protection ─── */
const protectedPaths = ['/dashboard', '/admin'];
const authPaths = ['/login', '/signup'];

/*
 * SECURITY HEADER NOTE:
 * Content-Security-Policy and all other security headers are defined in ONE
 * place only: next.config.ts (headers()). This proxy used to duplicate them,
 * which let the two sources drift apart. Do not add security headers here.
 */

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

  /* 2. Auth guard.
   * better-auth is configured with advanced.cookiePrefix 'aura_fitness',
   * so the session cookie is 'aura_fitness.session_token'. The default
   * name is kept as a fallback for safety. */
  const sessionCookie =
    request.cookies.get('aura_fitness.session_token')?.value ||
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

  /* 3. Request correlation ID (observability only — not a security header) */
  const requestId = request.headers.get('x-request-id') || randomUUID();
  const response = NextResponse.next();
  response.headers.set('X-Request-Id', requestId);

  return response;
}

export const config = {
  matcher: ['/((?!_next|api/|favicon.ico|images|.*\\.).*)'],
};
