import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import {
  ensureSchema,
  insertLead,
  logAuditEvent,
  getMembershipByUserId,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';
import Stripe from 'stripe';

export const runtime = 'nodejs';

const VALID_PLANS = ['essential', 'performance', 'elite'] as const;
type Plan = (typeof VALID_PLANS)[number];

const membershipLeadSchema = z.object({
  firstName: z.string().trim().min(1, 'Valid first name required').max(100, 'Valid first name required'),
  lastName: z.string().trim().min(1, 'Valid last name required').max(100, 'Valid last name required'),
  email: z
    .string()
    .trim()
    .max(254, 'Valid email required')
    .email('Invalid email address'),
  phone: z.string().trim().max(20, 'Invalid phone').optional().or(z.literal('')),
  plan: z.string().optional(),
  billing: z
    .string()
    .optional()
    .refine((val) => val === undefined || val === 'monthly', {
      message: 'Annual billing is not available yet. Please choose monthly billing.',
    }),
  dob: z.string().max(300).optional(),
  emergencyContact: z.string().max(300).optional(),
  emergencyPhone: z.string().max(300).optional(),
  experience: z.string().max(300).optional(),
  goals: z.string().max(300).optional(),
  injuries: z.string().max(300).optional(),
  preferredTimes: z.string().max(300).optional(),
});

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
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'membership:get', 5, 60_000);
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

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const membership = await getMembershipByUserId(session.user.id);
    return NextResponse.json({ membership });
  } catch (error) {
    console.error('[MEMBERSHIP] Failed to fetch membership:', formatSafeError(error));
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
    if (contentLength && parseInt(contentLength, 10) > 10000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const parsed = membershipLeadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid membership request' },
        { status: 400 },
      );
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      plan,
      dob,
      emergencyContact,
      emergencyPhone,
      experience,
      goals,
      injuries,
      preferredTimes,
    } = parsed.data;

    const validatedPlan: Plan =
      plan && (VALID_PLANS as readonly string[]).includes(plan)
        ? (plan as Plan)
        : 'essential';

    const asShortString = (value: string | undefined, max = 300): string | undefined =>
      value && value.trim() ? value.trim().slice(0, max) : undefined;

    const leadMetadata: Record<string, string> = {};
    const extras = {
      dob,
      emergencyContact,
      emergencyPhone,
      experience,
      goals,
      injuries,
      preferredTimes,
    };
    for (const [key, value] of Object.entries(extras)) {
      const clean = asShortString(value);
      if (clean) leadMetadata[key] = clean;
    }

    await insertLead({
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      phone: phone ? phone : undefined,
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
  } catch (error) {
    console.error('[MEMBERSHIP] Failed to process lead:', formatSafeError(error));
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
  } catch (error) {
    console.error('[MEMBERSHIP] Cancellation failed:', formatSafeError(error));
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
