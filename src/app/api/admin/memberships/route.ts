import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin';
import {
  getAllMemberships,
  ensureSchema,
  logAuditEvent,
  updateMembershipStatus,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

const patchMembershipSchema = z.object({
  userId: z.string().trim().min(1, 'userId required').max(128),
  status: z.enum(['active', 'inactive', 'expired', 'cancelled', 'past_due', 'unpaid']),
});

// GET - Get all memberships
export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:memberships:get', 5, 60_000);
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

  const admin = await requireAdmin(request, 'admin_memberships');
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10) || 100, 200);

  try {
    const memberships = await getAllMemberships(limit);
    return NextResponse.json({ memberships });
  } catch (error) {
    console.error('[ADMIN_MEMBERSHIPS] Error fetching memberships:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to fetch memberships' }, { status: 500 });
  }
}

// PATCH - Update membership status
export async function PATCH(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'admin:memberships:patch', 5, 60_000);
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

  const admin = await requireAdmin(request, 'admin_memberships');
  if (admin instanceof NextResponse) return admin;

  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const parsed = patchMembershipSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid membership update payload' },
        { status: 400 },
      );
    }

    const { userId, status } = parsed.data;
    const membership = await updateMembershipStatus(userId, status);

    if (!membership) {
      return NextResponse.json({ error: 'Membership not found' }, { status: 404 });
    }

    await logAuditEvent({
      event: 'ADMIN_MEMBERSHIP_STATUS_CHANGED',
      actor: admin.userId,
      resource: 'membership',
      result: 'success',
      ip_address: ip,
      metadata: { status, targetUserId: userId },
    });

    return NextResponse.json({ membership });
  } catch (error) {
    console.error('[ADMIN_MEMBERSHIPS] Error updating membership:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to update membership' }, { status: 500 });
  }
}
