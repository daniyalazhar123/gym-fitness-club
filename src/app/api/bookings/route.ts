import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { z } from 'zod';
import {
  getBookingsByUser,
  getMembershipByUserId,
  cancelBookingForUser,
  logAuditEvent,
} from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { isAdminUser } from '@/lib/admin';
import { auth } from '@/lib/auth';
import { config } from '@/config/demo-data';
import { publishBookingEvent } from '@/lib/booking-events';
import { getClientIp } from '@/lib/request-ip';
import { formatSafeError } from '@/lib/pii';

const createBookingSchema = z.object({
  classId: z.string().trim().min(1, 'classId required').max(64),
  name: z.string().trim().min(1, 'Valid name required').max(200, 'Valid name required'),
  email: z.string().trim().max(254, 'Valid email required').email('Invalid email address').optional(),
  phone: z.string().trim().max(30, 'Invalid phone').optional(),
});

const cancelBookingSchema = z.object({
  bookingId: z.string().uuid('Valid bookingId is required'),
  status: z.literal('cancelled').optional(),
});

/**
 * Lazily created transactional pool — same lazy-init + SSL pattern as
 * src/lib/auth.ts. Needed because the neon HTTP driver used by db.ts runs
 * every tagged-template query as a separate transaction, so BEGIN/COMMIT
 * isolation must come from a real (pg) connection here.
 */
let _pool: Pool | null = null;
function getPool(): Pool {
  if (!_pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL environment variable is required');
    _pool = new Pool({
      connectionString: url,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl:
        process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: true }
          : false,
    });
  }
  return _pool;
}

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'bookings:get', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const queryUserId = searchParams.get('userId');

  try {
    if (await isAdminUser(session.user.id)) {
      const bookings = await getBookingsByUser(queryUserId || session.user.id);
      return NextResponse.json({ bookings });
    }

    // SECURITY (Rule 12): Only return bookings owned by session.user.id.
    const bookings = await getBookingsByUser(session.user.id);
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('[BOOKINGS] Failed to fetch bookings:', formatSafeError(error));
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'bookings', 5, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: result.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) },
      },
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // SECURITY: Require an active paid membership before allowing class bookings.
  const membership = await getMembershipByUserId(session.user.id);
  if (!membership || membership.status !== 'active') {
    return NextResponse.json(
      { error: 'An active membership is required to book classes.' },
      { status: 403 },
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

    const parsed = createBookingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking request' },
        { status: 400 },
      );
    }

    const { classId, email } = parsed.data;

    if (email !== undefined && email.toLowerCase() !== session.user.email?.toLowerCase()) {
      return NextResponse.json(
        { error: 'Bookings must use your account email address.' },
        { status: 400 },
      );
    }
    const guestEmail = session.user.email?.toLowerCase() || '';

    const scheduleClass = config.schedule.classes.find((c) => c.id === classId);
    if (!scheduleClass) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 });
    }

    // Resolve the next occurrence date for the weekly slot.
    const today = new Date();
    const dayOfWeek = scheduleClass.day;
    const classDate = new Date(today);
    const diff = (dayOfWeek - today.getDay() + 7) % 7 || 7;
    classDate.setDate(today.getDate() + diff);
    const dateStr = classDate.toISOString().split('T')[0];

    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        `${classId}:${dateStr}`,
      ]);

      const countResult = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM bookings
         WHERE class_id = $1 AND class_date = $2 AND status = $3`,
        [classId, dateStr, 'confirmed'],
      );
      const currentBooked = Number(countResult.rows[0]?.cnt ?? 0);

      if (currentBooked >= scheduleClass.capacity) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'Class is fully booked. Please try another session.' },
          { status: 409 },
        );
      }

      const duplicate = await client.query(
        `SELECT 1 FROM bookings
         WHERE user_id = $1 AND class_id = $2 AND class_date = $3 AND status = $4
         LIMIT 1`,
        [session.user.id, classId, dateStr, 'confirmed'],
      );
      if (duplicate.rowCount && duplicate.rowCount > 0) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'You have already booked this class session.' },
          { status: 409 },
        );
      }

      const insertResult = await client.query(
        `INSERT INTO bookings
           (user_id, guest_email, class_id, class_name, class_date,
            class_time, trainer, location, status)
         SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9
         WHERE (SELECT COUNT(*)::int FROM bookings
                WHERE class_id = $3 AND class_date = $5 AND status = $9)
               < $10
         RETURNING id, user_id, guest_email, class_id, class_name,
                   class_date::text AS class_date,
                   class_time::text AS class_time,
                   trainer, location, status`,
        [
          session.user.id,
          guestEmail,
          classId,
          scheduleClass.name,
          dateStr,
          scheduleClass.time,
          scheduleClass.trainer,
          scheduleClass.location,
          'confirmed',
          scheduleClass.capacity,
        ],
      );

      if (insertResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'Class is fully booked. Please try another session.' },
          { status: 409 },
        );
      }

      await client.query('COMMIT');

      const booking = insertResult.rows[0];
      const slots_left = Math.max(0, scheduleClass.capacity - (currentBooked + 1));
      const urgent_alert_token = slots_left <= 3;

      void publishBookingEvent({
        bookingId: booking.id,
        userId: session.user.id,
        classId,
        className: scheduleClass.name,
        date: dateStr,
      });

      return NextResponse.json({
        success: true,
        booking: {
          id: booking.id,
          class_name: booking.class_name,
          class_date: booking.class_date,
          class_time: booking.class_time,
          trainer: booking.trainer,
          location: booking.location,
          status: booking.status,
        },
        slots_left,
        urgent_alert_token,
        ...(urgent_alert_token && slots_left > 0
          ? { scarcity_alert: `Only ${slots_left} spot(s) remaining!` }
          : {}),
      });
    } catch (txError) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw txError;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('[BOOKINGS] Failed to create booking:', formatSafeError(error));
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 },
    );
  }
}

async function handleCancelBooking(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(ip, 'bookings:cancel', 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many cancellation requests. Please try again later.' },
      {
        status: rl.unavailable ? 503 : 429,
        headers: { 'Retry-After': String(Math.ceil(rl.resetMs / 1000)) },
      },
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const queryId = searchParams.get('id') || searchParams.get('bookingId');

    let payload: unknown = queryId ? { bookingId: queryId } : undefined;
    if (!payload) {
      try {
        payload = await request.json();
      } catch {
        return NextResponse.json({ error: 'Invalid JSON or missing bookingId' }, { status: 400 });
      }
    }

    const parsed = cancelBookingSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Valid bookingId is required' },
        { status: 400 },
      );
    }

    const cancelled = await cancelBookingForUser(parsed.data.bookingId, session.user.id);
    if (!cancelled) {
      return NextResponse.json(
        { error: 'Confirmed booking not found' },
        { status: 404 },
      );
    }

    await logAuditEvent({
      event: 'BOOKING_CANCELLED',
      actor: session.user.id,
      resource: cancelled.id,
      result: 'success',
      ip_address: ip,
      metadata: { classId: cancelled.class_id, classDate: cancelled.class_date },
    });

    return NextResponse.json({
      success: true,
      booking: {
        id: cancelled.id,
        class_name: cancelled.class_name,
        class_date: cancelled.class_date,
        class_time: cancelled.class_time,
        trainer: cancelled.trainer,
        location: cancelled.location,
        status: cancelled.status,
      },
    });
  } catch (error) {
    console.error('[BOOKINGS] Failed to cancel booking:', formatSafeError(error));
    return NextResponse.json(
      { error: 'Failed to cancel booking' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  return handleCancelBooking(request);
}

export async function PATCH(request: NextRequest) {
  return handleCancelBooking(request);
}
