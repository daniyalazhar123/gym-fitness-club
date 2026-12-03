import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { getNewsletterSubscribers, ensureSchema } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

// GET - Get all newsletter subscribers
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:subscribers', 5, 60_000);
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

  const admin = await requireAdmin(request, 'admin_subscribers');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10) || 50, 100);

  try {
    const subscribers = await getNewsletterSubscribers(limit);
    return NextResponse.json({ subscribers });
  } catch (error) {
    console.error('[ADMIN_SUBSCRIBERS] Error fetching subscribers:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to fetch subscribers' }, { status: 500 });
  }
}
