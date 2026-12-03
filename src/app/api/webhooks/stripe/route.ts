import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import {
  ensureSchema,
  claimStripeWebhookEvent,
  releaseStripeWebhookEvent,
  upsertMembershipFromSubscription,
  cancelMembershipBySubscriptionId,
  markMembershipPastDueBySubscriptionId,
  type MembershipPlan,
  type MembershipStatus,
  type BillingCycle,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

export const runtime = 'nodejs';

let _verifierStripe: Stripe | null = null;
let _apiStripe: Stripe | null = null;

function getWebhookVerifierStripe(): Stripe {
  if (!_verifierStripe) {
    _verifierStripe = new Stripe(
      process.env.STRIPE_SECRET_KEY || 'sk_webhook_signature_verifier',
      { apiVersion: '2026-08-26.dahlia' },
    );
  }
  return _verifierStripe;
}

function getStripeApiClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  if (!_apiStripe) {
    _apiStripe = new Stripe(key, { apiVersion: '2026-08-26.dahlia' });
  }
  return _apiStripe;
}

function normalizePlan(raw: string | null | undefined): MembershipPlan {
  if (raw === 'essential' || raw === 'performance' || raw === 'elite') {
    return raw;
  }
  return 'essential';
}

function normalizeBillingCycle(raw: string | null | undefined): BillingCycle {
  if (raw === 'annual' || raw === 'year' || raw === 'yearly') {
    return 'annual';
  }
  return 'monthly';
}

function mapStripeStatus(rawStatus: string | null | undefined): MembershipStatus {
  switch (rawStatus) {
    case 'active':
    case 'trialing':
      return 'active';
    case 'past_due':
      return 'past_due';
    case 'canceled':
      return 'cancelled';
    case 'unpaid':
      return 'unpaid';
    case 'incomplete_expired':
      return 'expired';
    case 'incomplete':
    default:
      return 'inactive';
  }
}

function extractCustomerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null | undefined,
): string | null {
  if (!customer) return null;
  return typeof customer === 'string' ? customer : customer.id ?? null;
}

async function syncFromSubscriptionObject(
  subscription: Stripe.Subscription,
  context: {
    customerId: string | null;
    email: string | null;
    userId: string | null;
    plan: MembershipPlan;
    billingCycle: BillingCycle;
  },
): Promise<void> {
  const rawSub = subscription as unknown as Record<string, unknown>;
  const firstItem = subscription.items?.data?.[0];
  const rawFirstItem = (firstItem ?? {}) as unknown as Record<string, unknown>;

  const priceCents = firstItem?.price?.unit_amount ?? 0;

  const periodStartSec =
    (typeof rawSub.current_period_start === 'number' ? rawSub.current_period_start : undefined) ??
    (typeof rawFirstItem.current_period_start === 'number'
      ? rawFirstItem.current_period_start
      : undefined) ??
    Math.floor(Date.now() / 1000);

  const periodEndSec =
    (typeof rawSub.current_period_end === 'number' ? rawSub.current_period_end : undefined) ??
    (typeof rawFirstItem.current_period_end === 'number'
      ? rawFirstItem.current_period_end
      : undefined) ??
    null;

  const startDate = new Date(periodStartSec * 1000).toISOString().split('T')[0];
  const endIso = periodEndSec ? new Date(periodEndSec * 1000).toISOString() : null;
  const endDate = endIso ? endIso.split('T')[0] : null;
  const nextBillingDate =
    endDate && context.billingCycle === 'monthly' ? endDate : null;

  let paymentLastFour: string | null = null;
  const defaultPm = subscription.default_payment_method;
  if (defaultPm && typeof defaultPm === 'object' && 'card' in defaultPm && defaultPm.card?.last4) {
    paymentLastFour = defaultPm.card.last4;
  }

  await upsertMembershipFromSubscription(subscription.id, {
    user_id: context.userId,
    customer_id: context.customerId,
    email: context.email,
    plan: context.plan,
    status: mapStripeStatus(subscription.status),
    billing_cycle: context.billingCycle,
    current_period_end: endIso,
    price_cents: priceCents,
    start_date: startDate,
    end_date: endDate,
    next_billing_date: nextBillingDate,
    payment_last_four: paymentLastFour,
  });
}

async function processStripeEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id;
      const customerId = extractCustomerId(session.customer);

      if (!subscriptionId || !customerId) {
        return;
      }

      const subscription = await getStripeApiClient().subscriptions.retrieve(subscriptionId, {
        expand: ['default_payment_method'],
      });

      const userId =
        session.client_reference_id ||
        session.metadata?.user_id ||
        subscription.metadata?.user_id ||
        null;
      const email =
        session.customer_email || session.customer_details?.email || null;
      const plan = normalizePlan(
        session.metadata?.plan || subscription.metadata?.plan,
      );
      const billingCycle = normalizeBillingCycle(
        session.metadata?.billing_cycle || subscription.metadata?.billing_cycle,
      );

      await syncFromSubscriptionObject(subscription, {
        customerId,
        email,
        userId,
        plan,
        billingCycle,
      });
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      if (!subscription.id) return;

      const firstItem = subscription.items?.data?.[0];
      const priceMeta = firstItem?.price?.metadata;
      const rawSub = subscription as unknown as Record<string, unknown>;
      const customerEmail =
        typeof rawSub.customer_email === 'string' ? rawSub.customer_email : null;

      await syncFromSubscriptionObject(subscription, {
        customerId: extractCustomerId(subscription.customer),
        email: customerEmail || priceMeta?.email || null,
        userId: subscription.metadata?.user_id || null,
        plan: normalizePlan(subscription.metadata?.plan || priceMeta?.plan),
        billingCycle: normalizeBillingCycle(
          subscription.metadata?.billing_cycle || firstItem?.price?.recurring?.interval,
        ),
      });
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      if (!subscription.id) return;
      await cancelMembershipBySubscriptionId(subscription.id);
      break;
    }

    case 'invoice.payment_failed': {
      const rawInvoice = event.data.object as unknown as {
        subscription?: string | { id?: string } | null;
        parent?: {
          subscription_details?: {
            subscription?: string | { id?: string } | null;
          } | null;
        } | null;
      };
      const subRef =
        rawInvoice.subscription ??
        rawInvoice.parent?.subscription_details?.subscription ??
        null;
      const subscriptionId =
        typeof subRef === 'string' ? subRef : subRef?.id ?? null;

      if (!subscriptionId) return;
      await markMembershipPastDueBySubscriptionId(subscriptionId);
      break;
    }

    default:
      break;
  }
}

/**
 * Verified Stripe webhook receiver on Next.js.
 * - Verifies HMAC + replay timestamp via stripe.webhooks.constructEvent
 * - Enforces atomic idempotency via the stripe_webhook_events table
 * - Releases the event claim and returns 500 on failure so Stripe retries
 */
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'webhooks:stripe', 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many webhook requests' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('[STRIPE_WEBHOOK] STRIPE_WEBHOOK_SECRET is not configured');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
  }

  const rawBody = await request.text();
  if (!rawBody) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const sigHeader = request.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;
  try {
    event = getWebhookVerifierStripe().webhooks.constructEvent(
      rawBody,
      sigHeader,
      webhookSecret,
    );
  } catch (err) {
    if (err instanceof Stripe.errors.StripeSignatureVerificationError) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  try {
    await ensureSchema();
    // Atomic idempotency gate against stripe_webhook_events
    const claimed = await claimStripeWebhookEvent(event.id, event.type);
    if (!claimed) {
      return NextResponse.json({ status: 'received', duplicate: true });
    }
  } catch (err) {
    console.error('[STRIPE_WEBHOOK] Idempotency check failed:', formatSafeError(err));
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }

  try {
    await processStripeEvent(event);
  } catch (err) {
    await releaseStripeWebhookEvent(event.id).catch(() => {});
    console.error('[STRIPE_WEBHOOK] Processing failed:', formatSafeError(err));
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }

  return NextResponse.json({ status: 'received' });
}
