import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { sql, ensureSchema } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

// GET - Get all class bookings
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:bookings', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_bookings');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10) || 100, 200);

  try {
    const bookings = await sql`
      SELECT id, user_id, guest_email, class_id, class_name,
             class_date::text AS class_date, class_time::text AS class_time,
             trainer, location, status, created_at::text AS created_at
      FROM bookings
      ORDER BY class_date DESC, class_time DESC
      LIMIT ${limit}
    `;
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('[ADMIN_BOOKINGS] Error fetching bookings:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}
