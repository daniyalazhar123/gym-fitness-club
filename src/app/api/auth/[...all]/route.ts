import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';
import { checkRateLimit } from '@/lib/rate-limit';

const handler = toNextJsHandler(auth);

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ all: string[] }> },
) {
  // toNextJsHandler expects only the request — params are extracted internally
  return handler.GET(request);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ all: string[] }> },
) {
  const ip = getClientIp(request);
  const url = request.nextUrl.pathname;

  // Stricter limits for sign-in (brute-force protection)
  if (url.includes('/sign-in')) {
    const result = checkRateLimit(ip, 'auth:sign-in', 5, 60_000);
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
    const result = checkRateLimit(ip, 'auth:sign-up', 10, 60_000);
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

  return handler.POST(request);
}
