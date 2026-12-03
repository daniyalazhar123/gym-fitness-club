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

function rateLimitedResponse(resetMs: number, message: string) {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        'Retry-After': String(Math.ceil(resetMs / 1000)),
        'X-RateLimit-Limit': '5',
        'X-RateLimit-Remaining': '0',
      },
    },
  );
}

export async function GET(request: NextRequest) {
  return getHandler().GET(request);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const url = request.nextUrl.pathname;

  if (url.includes('/sign-in')) {
    const result = await checkRateLimit(ip, 'auth:sign-in', 5, 60_000);
    if (!result.allowed) {
      return rateLimitedResponse(result.resetMs, 'Too many login attempts. Please try again later.');
    }
  }

  if (url.includes('/sign-up')) {
    const result = await checkRateLimit(ip, 'auth:sign-up', 5, 60_000);
    if (!result.allowed) {
      return rateLimitedResponse(result.resetMs, 'Too many signup attempts. Please try again later.');
    }
  }

  if (url.includes('/request-password-reset') || url.includes('/forget-password')) {
    const result = await checkRateLimit(ip, 'auth:request-password-reset', 5, 60_000);
    if (!result.allowed) {
      return rateLimitedResponse(result.resetMs, 'Too many password reset requests. Please try again later.');
    }
  }

  if (url.includes('/reset-password')) {
    const result = await checkRateLimit(ip, 'auth:reset-password', 5, 60_000);
    if (!result.allowed) {
      return rateLimitedResponse(result.resetMs, 'Too many password reset attempts. Please try again later.');
    }
  }

  return getHandler().POST(request);
}
