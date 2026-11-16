import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request, 'admin_check');
    if (admin instanceof NextResponse) {
      return NextResponse.json({ authorized: false });
    }
    return NextResponse.json({ authorized: true });
  } catch {
    console.error('Admin check error');
    return NextResponse.json({ authorized: false });
  }
}
