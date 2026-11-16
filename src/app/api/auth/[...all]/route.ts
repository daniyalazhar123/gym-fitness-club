import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

// Lazy handler — toNextJsHandler must not be called at module load time,
// because auth() requires DATABASE_URL which may not be available during build.
function getHandler() {
  return toNextJsHandler(auth);
}

export async function GET(request: NextRequest) {
  // toNextJsHandler expects only the request — params are extracted internally
  return getHandler().GET(request);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const url = request.nextUrl.pathname;

  // Stricter limits for sign-in (brute-force protection)
  if (url.includes('/sign-in')) {
    const result = await checkRateLimit(ip, 'auth:sign-in', 5, 60_000);
    if (!result.allowed) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil(result.resetMs / 1000)),
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': '0',
          },
        },
      );
    }
  }

  // Moderate limits for sign-up
  if (url.includes('/sign-up')) {
    const result = await checkRateLimit(ip, 'auth:sign-up', 10, 60_000);
    if (!result.allowed) {
      return NextResponse.json(
        { error: 'Too many signup attempts. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil(result.resetMs / 1000)),
            'X-RateLimit-Limit': '10',
            'X-RateLimit-Remaining': '0',
          },
        },
      );
    }
  }

  return getHandler().POST(request);
}
