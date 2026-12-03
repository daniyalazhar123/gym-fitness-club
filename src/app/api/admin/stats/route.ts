import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { sql, ensureSchema } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

// GET - Get dashboard stats
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:stats', 5, 60_000);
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

  const admin = await requireAdmin(request, 'admin_stats');
  if (admin instanceof NextResponse) return admin;

  try {
    const [leadsCount, subscribersCount, membershipsData] = (await Promise.all([
      sql`SELECT COUNT(*)::int as count FROM leads`,
      sql`SELECT COUNT(*)::int as count FROM newsletter_subscribers`,
      sql`
        SELECT
          COUNT(*)::int as total,
          COUNT(*) FILTER (WHERE status = 'active')::int as active,
          COUNT(*) FILTER (WHERE status = 'expired' OR status = 'cancelled')::int as inactive
        FROM memberships
      `,
    ])) as unknown as [
      { count?: number }[],
      { count?: number }[],
      { total?: number; active?: number; inactive?: number }[],
    ];

    const stats = {
      leadsCount: Number(leadsCount[0]?.count ?? 0),
      subscribersCount: Number(subscribersCount[0]?.count ?? 0),
      totalMemberships: Number(membershipsData[0]?.total ?? 0),
      activeMemberships: Number(membershipsData[0]?.active ?? 0),
      inactiveMemberships: Number(membershipsData[0]?.inactive ?? 0),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('[ADMIN_STATS] Error fetching admin stats:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
