import { NextRequest, NextResponse } from 'next/server';
import { getClassAvailability } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

export const dynamic = 'force-dynamic';

/**
 * Public class availability (aggregate confirmed-booking counts only, no
 * PII). Lets the classes page show REAL fill levels instead of static demo
 * numbers. Scoped to the next 7 days of scheduled class occurrences.
 */
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'bookings:availability', 60, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) } },
    );
  }

  try {
    const availability = await getClassAvailability();
    return NextResponse.json({
      availability,
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to load availability' },
      { status: 500 },
    );
  }
}
