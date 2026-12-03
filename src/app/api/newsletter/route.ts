import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { z } from 'zod';
import {
  insertNewsletterSubscriber,
  confirmNewsletterSubscriber,
  unsubscribeNewsletterSubscriber,
  logAuditEvent,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

const newsletterSubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Valid email required')
    .max(254, 'Valid email required')
    .email('Invalid email address'),
});

const newsletterTokenQuerySchema = z.object({
  token: z.string().trim().min(1, 'Invalid or missing token').max(128, 'Invalid or missing token'),
  action: z.enum(['confirm', 'unsubscribe']).default('confirm'),
});

function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  return process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000';
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'AURA FITNESS <onboarding@resend.dev>';
  if (!apiKey) {
    console.error('[NEWSLETTER] RESEND_API_KEY not configured — confirmation email not sent');
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) {
      console.error('[NEWSLETTER] Resend delivery failed with status', res.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('[NEWSLETTER] Resend request error:', formatSafeError(error));
    return false;
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'newsletter', 5, 60_000);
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
    if (contentLength && parseInt(contentLength, 10) > 5000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const parsed = newsletterSubscribeSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Valid email required' },
        { status: 400 },
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const confirmToken = randomBytes(32).toString('hex');
    await insertNewsletterSubscriber({
      email: normalizedEmail,
      source: 'newsletter_form',
      ip_address: ip,
      confirm_token: confirmToken,
    });

    const siteUrl = getSiteUrl();
    const confirmUrl = `${siteUrl}/api/newsletter?token=${confirmToken}`;
    const unsubscribeUrl = `${siteUrl}/api/newsletter?token=${confirmToken}&action=unsubscribe`;
    if (siteUrl) {
      const delivered = await sendEmail(
        normalizedEmail,
        'Confirm your AURA FITNESS newsletter subscription',
        `<p>Hi,</p><p>Please confirm your newsletter subscription for AURA FITNESS by clicking the link below:</p><p><a href="${confirmUrl}">Confirm subscription</a></p><p>If you did not request this, you can safely ignore this email or <a href="${unsubscribeUrl}">unsubscribe</a>.</p>`,
      );
      if (!delivered) {
        await logAuditEvent({
          event: 'NEWSLETTER_CONFIRM_EMAIL_FAILED',
          resource: 'newsletter_form',
          result: 'failure',
          ip_address: ip,
          metadata: { reason: 'delivery_unavailable' },
        });
      }
    }

    await logAuditEvent({
      event: 'NEWSLETTER_SUBSCRIBE',
      resource: 'newsletter_form',
      result: 'success',
      ip_address: ip,
      metadata: { source: 'newsletter_form', double_opt_in: true },
    });

    return NextResponse.json({
      success: true,
      message: 'Almost done! Check your inbox for a confirmation link to finish subscribing.',
    });
  } catch (error) {
    console.error('[NEWSLETTER] Subscribe failed:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to subscribe. Please try again.' }, { status: 500 });
  }
}

// ─── Confirmation + unsubscribe links (GET from email clicks) ───

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'newsletter:get', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  const { searchParams } = new URL(request.url);
  const parsed = newsletterTokenQuerySchema.safeParse({
    token: searchParams.get('token') ?? '',
    action: searchParams.get('action') || 'confirm',
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid or missing token' }, { status: 400 });
  }

  const { token, action } = parsed.data;

  try {
    if (action === 'unsubscribe') {
      const subscriber = await unsubscribeNewsletterSubscriber(token);
      if (!subscriber) {
        return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
      }
      await logAuditEvent({
        event: 'NEWSLETTER_UNSUBSCRIBE',
        resource: 'newsletter',
        result: 'success',
      });
      return NextResponse.json({
        success: true,
        message: 'You have been unsubscribed. You will not receive further emails.',
      });
    }

    const subscriber = await confirmNewsletterSubscriber(token);
    if (!subscriber) {
      return NextResponse.json(
        { error: 'Invalid or expired confirmation link' },
        { status: 404 },
      );
    }
    await logAuditEvent({
      event: 'NEWSLETTER_CONFIRMED',
      resource: 'newsletter',
      result: 'success',
    });
    return NextResponse.json({
      success: true,
      message: 'Your subscription is confirmed. Welcome to AURA FITNESS!',
    });
  } catch (error) {
    console.error('[NEWSLETTER] Confirmation handler failed:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
