import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { insertLead, logAuditEvent } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

const contactFormSchema = z.object({
  name: z.string().trim().min(1, 'Valid name required').max(200, 'Valid name required'),
  email: z
    .string()
    .trim()
    .max(254, 'Valid email required')
    .email('Invalid email address'),
  phone: z.string().trim().max(20, 'Invalid phone').optional().or(z.literal('')),
  message: z.string().trim().max(2000, 'Message too long').optional().or(z.literal('')),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'contact', 5, 60_000);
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

    const parsed = contactFormSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid contact form data' },
        { status: 400 },
      );
    }

    const { name, email, phone, message } = parsed.data;

    await insertLead({
      name,
      email: email.toLowerCase(),
      phone: phone ? phone : undefined,
      message: message ? message : undefined,
      source: 'contact_form',
    });

    await logAuditEvent({
      event: 'CONTACT_SUBMISSION',
      resource: 'contact_form',
      result: 'success',
      ip_address: ip,
      metadata: { source: 'contact_form' },
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you! We will get back to you within 24 hours.',
    });
  } catch (error) {
    console.error('[CONTACT] Submission failed:', formatSafeError(error));
    return NextResponse.json({ error: 'Failed to submit form' }, { status: 500 });
  }
}
