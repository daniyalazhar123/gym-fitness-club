import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:check', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  try {
    const admin = await requireAdmin(request, 'admin_check');
    if (admin instanceof NextResponse) {
      return NextResponse.json({ authorized: false });
    }
    return NextResponse.json({ authorized: true });
  } catch (error) {
    console.error('[ADMIN_CHECK] Error:', formatSafeError(error));
    return NextResponse.json({ authorized: false });
  }
}
