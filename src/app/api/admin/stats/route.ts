import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { sql, ensureSchema } from '@/lib/db';

// GET - Get dashboard stats
export async function GET(request: NextRequest) {
  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_stats');
  if (admin instanceof NextResponse) return admin;

  try {
    // Get counts from database
    const [leadsCount, subscribersCount, membershipsData] = await Promise.all([
      sql`SELECT COUNT(*)::int as count FROM leads`,
      sql`SELECT COUNT(*)::int as count FROM newsletter_subscribers`,
      sql`
        SELECT
          COUNT(*)::int as total,
          COUNT(*) FILTER (WHERE status = 'active')::int as active,
          COUNT(*) FILTER (WHERE status = 'expired' OR status = 'cancelled')::int as inactive
        FROM memberships
      `,
    ]) as any;

    const stats = {
      leadsCount: Number(leadsCount[0]?.count ?? 0),
      subscribersCount: Number(subscribersCount[0]?.count ?? 0),
      totalMemberships: Number(membershipsData[0]?.total ?? 0),
      activeMemberships: Number(membershipsData[0]?.active ?? 0),
      inactiveMemberships: Number(membershipsData[0]?.inactive ?? 0),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
