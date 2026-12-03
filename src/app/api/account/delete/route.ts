import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth } from '@/lib/auth';
import {
  logAuditEvent,
  requestAccountDeletion,
  deleteAccountData,
  getMembershipByUserId,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

/**
 * Account deletion endpoint.
 * SECURITY: Requires authenticated session. User can only delete their own
 * account, and the deletion is REAL: an active Stripe subscription is
 * cancelled first (no member keeps being billed after deletion), then every
 * row belonging to the user is erased in one transaction. The UI warns
 * "This action cannot be undone" — the backend now matches that promise.
 */
export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  // Rate limit: 3 deletion requests per hour
  const ip = getClientIp(request);
  const rl = await checkRateLimit(session.user.id, 'account:delete', 3, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many deletion requests. Please try again later.' },
      { status: 429 },
    );
  }

  const userId = session.user.id;
  const email = session.user.email;
  const isEmailVerified = session.user.emailVerified === true && Boolean(email);

  try {
    // 1. Cancel an active Stripe subscription BEFORE erasing data.
    //    If cancellation fails, the account stays intact so the user can
    //    retry — deleting a member who is still being billed is worse.
    const membership = await getMembershipByUserId(userId).catch(() => null);
    const subscriptionId = membership?.stripe_subscription_id;
    if (subscriptionId && ['active', 'past_due', 'unpaid'].includes(membership?.status ?? '')) {
      const secretKey = process.env.STRIPE_SECRET_KEY;
      if (!secretKey) {
        return NextResponse.json(
          { error: 'Billing configuration missing. Please contact the front desk to close your account.' },
          { status: 503 },
        );
      }
      try {
        const stripe = new Stripe(secretKey, { apiVersion: '2026-08-26.dahlia' });
        await stripe.subscriptions.cancel(subscriptionId);
        await logAuditEvent({
          event: 'ACCOUNT_DELETION_SUBSCRIPTION_CANCELLED',
          actor: userId,
          resource: subscriptionId,
          result: 'success',
          ip_address: ip,
        });
      } catch {
        return NextResponse.json(
          {
            error:
              'Your membership could not be cancelled with the payment provider. Please cancel your membership first (or contact the front desk), then delete your account.',
          },
          { status: 409 },
        );
      }
    }

    // 2. Audit trail of the request (before erasure).
    await logAuditEvent({
      event: 'ACCOUNT_DELETION_REQUESTED',
      actor: userId,
      resource: 'user',
      result: 'success',
      ip_address: ip,
    });

    // 3. Record the request (audit/history), then erase everything.
    // SECURITY (Rule 12): Only delete leads/newsletter_subscribers by email
    // when session.user.id matches AND the email address is verified.
    const canDeleteByEmail = isEmailVerified && session.user.id === userId;
    await requestAccountDeletion(userId, canDeleteByEmail ? (email ?? '') : '');
    await deleteAccountData(userId, {
      email: canDeleteByEmail ? email : null,
      emailVerified: canDeleteByEmail,
    });

    // 4. Final audit entry — actor id is intentionally retained in the
    //    system event log (no personal data beyond the opaque id).
    await logAuditEvent({
      event: 'ACCOUNT_DELETED',
      actor: userId,
      resource: 'user',
      result: 'success',
      ip_address: ip,
    });

    return NextResponse.json({
      success: true,
      message: 'Your account and all associated data have been permanently deleted.',
    });
  } catch {
    await logAuditEvent({
      event: 'ACCOUNT_DELETION_FAILED',
      actor: userId,
      resource: 'user',
      result: 'failure',
      ip_address: ip,
      metadata: { reason: 'processing_error' },
    });

    return NextResponse.json(
      { error: 'Failed to process deletion request' },
      { status: 500 },
    );
  }
}
