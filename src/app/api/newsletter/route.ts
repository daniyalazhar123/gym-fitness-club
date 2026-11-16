import { NextRequest, NextResponse } from 'next/server';
import { insertNewsletterSubscriber, logAuditEvent } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'newsletter', 5, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) } },
    );
  }

  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 5000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string' || email.length > 254) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    await insertNewsletterSubscriber({
      email: String(email).trim().toLowerCase(),
      source: 'newsletter_form',
      ip_address: ip,
    });

    await logAuditEvent({
      event: 'NEWSLETTER_SUBSCRIBE',
      resource: 'newsletter_form',
      result: 'success',
      ip_address: ip,
      metadata: { source: 'newsletter_form' },
    });

    return NextResponse.json({
      success: true,
      message: 'You\'re now subscribed!',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to subscribe. Please try again.' }, { status: 500 });
  }
}
