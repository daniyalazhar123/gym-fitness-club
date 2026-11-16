import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { getLeads, ensureSchema } from '@/lib/db';

// GET - Get all contact form leads
export async function GET(request: NextRequest) {
  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_leads');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

  try {
    const leads = await getLeads(limit);
    return NextResponse.json({ leads });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}
