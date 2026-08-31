import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { logAuditEvent, requestAccountDeletion } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';

/**
 * Account deletion request endpoint.
 * SECURITY: Requires authenticated session. User can only delete their own account.
 */
export async function POST(request: NextRequest) {
  // Verify authentication
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  // Rate limit: 3 deletion requests per hour
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rl = checkRateLimit(`delete:${session.user.id}`, 'account:delete', 3, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many deletion requests. Please try again later.' },
      { status: 429 },
    );
  }

  try {
    const userId = session.user.id;
    const email = session.user.email;

    // Log the deletion request (before any deletion happens)
    await logAuditEvent({
      event: 'ACCOUNT_DELETION_REQUESTED',
      actor: userId,
      resource: 'user',
      result: 'success',
      ip_address: ip,
    });

    // Create a deletion request record (soft delete — actual deletion handled by admin or cron)
    await requestAccountDeletion(userId, email);

    return NextResponse.json({
      success: true,
      message: 'Your account deletion request has been submitted. Your data will be removed within 30 days.',
    });
  } catch (error) {
    await logAuditEvent({
      event: 'ACCOUNT_DELETION_FAILED',
      actor: session.user.id,
      resource: 'user',
      result: 'failure',
      ip_address: ip,
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    });

    return NextResponse.json(
      { error: 'Failed to process deletion request' },
      { status: 500 },
    );
  }
}
