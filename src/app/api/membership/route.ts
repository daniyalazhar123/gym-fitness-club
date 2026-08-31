import { NextRequest, NextResponse } from 'next/server';
import { insertLead, logAuditEvent } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';

const VALID_PLANS = ['essential', 'performance', 'elite'];
const VALID_BILLING = ['monthly', 'annual'];

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = checkRateLimit(ip, 'membership', 5, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) } },
    );
  }

  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const body = await request.json();
    const { firstName, lastName, email, phone, plan, billing } = body;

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

    const validatedPlan = VALID_PLANS.includes(plan) ? plan : 'unspecified';
    const validatedBilling = VALID_BILLING.includes(billing) ? billing : 'monthly';

    await insertLead({
      name: `${String(firstName).trim()} ${String(lastName).trim()}`,
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : undefined,
      source: 'membership_modal',
    });

    await logAuditEvent({
      event: 'MEMBERSHIP_SUBMISSION',
      resource: 'membership_form',
      result: 'success',
      ip_address: ip,
      metadata: { plan: validatedPlan, billing: validatedBilling },
    });

    return NextResponse.json({
      success: true,
      message: 'Welcome to AURA FITNESS! Your membership application has been received.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process membership' }, { status: 500 });
  }
}
