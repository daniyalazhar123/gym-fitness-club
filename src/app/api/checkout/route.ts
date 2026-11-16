import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import Stripe from 'stripe';

export const runtime = 'nodejs';

const MONTHLY_PRICE_MAP: Record<string, string | undefined> = {
  essential: process.env.STRIPE_PRICE_ID_ESSENTIAL,
  performance: process.env.STRIPE_PRICE_ID_PERFORMANCE,
  elite: process.env.STRIPE_PRICE_ID_ELITE,
};

let _stripe: Stripe | null = null;

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  if (!_stripe) {
    _stripe = new Stripe(key, {
      apiVersion: '2026-08-26.dahlia',
    });
  }
  return _stripe;
}

function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  if (process.env.NODE_ENV === 'production') {
    throw new Error('NEXT_PUBLIC_SITE_URL is required in production');
  }
  return 'http://localhost:3000';
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  const result = await checkRateLimit(ip, 'checkout', 10, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many checkout requests. Please try again later.' },
      {
        status: result.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) },
      },
    );
  }

  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Please sign in before starting a membership.' },
        { status: 401 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const { plan, billing } = body as { plan?: unknown; billing?: unknown };

    if (billing !== undefined && billing !== 'monthly') {
      return NextResponse.json(
        { error: 'Annual billing is not available yet. Please choose monthly billing.' },
        { status: 400 },
      );
    }

    if (typeof plan !== 'string' || !Object.hasOwn(MONTHLY_PRICE_MAP, plan)) {
      return NextResponse.json({ error: 'Invalid plan selected' }, { status: 400 });
    }

    const priceId = MONTHLY_PRICE_MAP[plan];
    if (!priceId) {
      return NextResponse.json(
        { error: 'Monthly price is not configured for this plan' },
        { status: 503 },
      );
    }

    const baseUrl = getSiteUrl();

    const checkoutSession = await getStripe().checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/join/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/join?checkout=cancelled`,
      customer_email: session.user.email,
      client_reference_id: session.user.id,
      metadata: {
        plan,
        billing_cycle: 'monthly',
        user_id: session.user.id,
      },
      subscription_data: {
        metadata: {
          plan,
          billing_cycle: 'monthly',
          user_id: session.user.id,
        },
      },
    });

    return NextResponse.json({
      success: true,
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch {
    console.error('[CHECKOUT] Failed to create checkout session');
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({ active: true });
}
