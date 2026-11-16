import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { getNewsletterSubscribers, ensureSchema } from '@/lib/db';

// GET - Get all newsletter subscribers
export async function GET(request: NextRequest) {
  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_subscribers');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

  try {
    const subscribers = await getNewsletterSubscribers(limit);
    return NextResponse.json({ subscribers });
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    return NextResponse.json({ error: 'Failed to fetch subscribers' }, { status: 500 });
  }
}
