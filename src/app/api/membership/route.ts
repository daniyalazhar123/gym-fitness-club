import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  ensureSchema,
  insertLead,
  logAuditEvent,
  getMembershipByUserId,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import Stripe from 'stripe';

export const runtime = 'nodejs';

const VALID_PLANS = ['essential', 'performance', 'elite'] as const;
type Plan = (typeof VALID_PLANS)[number];

let _stripe: Stripe | null = null;

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is not configured');
  if (!_stripe) {
    _stripe = new Stripe(key, { apiVersion: '2026-08-26.dahlia' });
  }
  return _stripe;
}

export async function GET(request: NextRequest) {
  await ensureSchema();

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const membership = await getMembershipByUserId(session.user.id);
    return NextResponse.json({ membership });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch membership' }, { status: 500 });
  }
}

/**
 * POST captures a lead only. Memberships are activated exclusively by the
 * verified Stripe webhook after a successful checkout.
 */
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  const result = await checkRateLimit(ip, 'membership', 5, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: result.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) },
      },
    );
  }

  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      email,
      phone,
      plan,
      billing,
      dob,
      emergencyContact,
      emergencyPhone,
      experience,
      goals,
      injuries,
      preferredTimes,
    } = body;

    if (!firstName || typeof firstName !== 'string' || firstName.length > 100) {
      return NextResponse.json({ error: 'Valid first name required' }, { status: 400 });
    }
    if (!lastName || typeof lastName !== 'string' || lastName.length > 100) {
      return NextResponse.json({ error: 'Valid last name required' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || email.length > 254) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }
    if (phone && (typeof phone !== 'string' || phone.length > 20)) {
      return NextResponse.json({ error: 'Invalid phone' }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }
    if (billing !== undefined && billing !== 'monthly') {
      return NextResponse.json(
        { error: 'Annual billing is not available yet. Please choose monthly billing.' },
        { status: 400 },
      );
    }

    const validatedPlan: Plan = VALID_PLANS.includes(plan) ? plan : 'essential';

    // Collect join-funnel extras that used to be silently discarded.
    // Each value is a plain, length-bounded string — stored as lead metadata
    // so staff can follow up on injuries, emergency contacts and goals.
    const asShortString = (value: unknown, max = 300): string | undefined =>
      typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : undefined;

    const leadMetadata: Record<string, string> = {};
    const extras = {
      dob,
      emergencyContact,
      emergencyPhone,
      experience,
      goals,
      injuries,
      preferredTimes,
    } as Record<string, unknown>;
    for (const [key, value] of Object.entries(extras)) {
      const clean = asShortString(value);
      if (clean) leadMetadata[key] = clean;
    }

    await insertLead({
      name: `${String(firstName).trim()} ${String(lastName).trim()}`,
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : undefined,
      metadata: Object.keys(leadMetadata).length > 0 ? leadMetadata : undefined,
      source: 'membership_form',
    });

    await logAuditEvent({
      event: 'MEMBERSHIP_SUBMISSION',
      resource: 'membership_form',
      result: 'success',
      ip_address: ip,
      metadata: { plan: validatedPlan, billing: 'monthly' },
    });

    return NextResponse.json({
      success: true,
      message:
        'Thank you. Create an account and complete checkout to activate your membership.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process membership' }, { status: 500 });
  }
}

/**
 * Cancellation is scheduled in Stripe. The database is updated by the Stripe
 * webhook so the local record never diverges from the payment provider.
 */
export async function DELETE(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const ip = getClientIp(request);
  const result = await checkRateLimit(session.user.id, 'membership:cancel', 3, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many cancellation requests. Please try again later.' },
      { status: result.unavailable ? 503 : 429 },
    );
  }

  try {
    const membership = await getMembershipByUserId(session.user.id);
    if (!membership) {
      return NextResponse.json({ error: 'No active membership found' }, { status: 404 });
    }
    if (!membership.stripe_subscription_id) {
      return NextResponse.json(
        { error: 'Membership is not linked to a Stripe subscription' },
        { status: 409 },
      );
    }

    await getStripe().subscriptions.update(membership.stripe_subscription_id, {
      cancel_at_period_end: true,
    });

    await logAuditEvent({
      event: 'MEMBERSHIP_CANCELLATION_SCHEDULED',
      actor: session.user.id,
      resource: 'membership',
      result: 'success',
      ip_address: ip,
      metadata: { plan: membership.plan },
    });

    return NextResponse.json({
      success: true,
      message:
        'Your membership cancellation has been scheduled. Access remains active until the end of the current billing period.',
    });
  } catch {
    await logAuditEvent({
      event: 'MEMBERSHIP_CANCELLATION_FAILED',
      actor: session.user.id,
      resource: 'membership',
      result: 'failure',
      ip_address: ip,
    });
    return NextResponse.json({ error: 'Failed to cancel membership' }, { status: 500 });
  }
}
