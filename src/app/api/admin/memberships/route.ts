import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import {
  getAllMemberships,
  ensureSchema,
  logAuditEvent,
  updateMembershipStatus,
} from '@/lib/db';
import { getClientIp } from '@/lib/request-ip';

// GET - Get all memberships
export async function GET(request: NextRequest) {
  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_memberships');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 200);

  try {
    const memberships = await getAllMemberships(limit);
    return NextResponse.json({ memberships });
  } catch (error) {
    console.error('Error fetching memberships:', error);
    return NextResponse.json({ error: 'Failed to fetch memberships' }, { status: 500 });
  }
}

// PATCH - Update membership status
export async function PATCH(request: NextRequest) {
  await ensureSchema();

  const admin = await requireAdmin(request, 'admin_memberships');
  if (admin instanceof NextResponse) return admin;

  try {
    const body = await request.json();
    const { userId, status } = body;

    if (!userId || !status) {
      return NextResponse.json({ error: 'userId and status required' }, { status: 400 });
    }

    if (!['active', 'inactive', 'expired', 'cancelled'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const membership = await updateMembershipStatus(userId, status);

    if (!membership) {
      return NextResponse.json({ error: 'Membership not found' }, { status: 404 });
    }

    await logAuditEvent({
      event: 'ADMIN_MEMBERSHIP_STATUS_CHANGED',
      actor: admin.userId,
      resource: 'membership',
      result: 'success',
      ip_address: getClientIp(request),
      metadata: { status, targetUserId: userId },
    });

    return NextResponse.json({ membership });
  } catch {
    console.error('Error updating membership');
    return NextResponse.json({ error: 'Failed to update membership' }, { status: 500 });
  }
}
