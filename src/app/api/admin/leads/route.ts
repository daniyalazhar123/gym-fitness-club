import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { getLeads, ensureSchema } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

// GET - Get all contact form leads
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:leads', 5, 60_000);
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

  const admin = await requireAdmin(request, 'admin_leads');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10) || 50, 100);

  try {
    const leads = await getLeads(limit);
    return NextResponse.json({ leads });
  } catch (error) {
    console.error('[ADMIN_LEADS] Error fetching leads:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}
