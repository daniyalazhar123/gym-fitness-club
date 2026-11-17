import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { getBookingsByUser } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';
import { isAdminUser } from '@/lib/admin';
import { auth } from '@/lib/auth';
import { config } from '@/config/demo-data';
import { publishBookingEvent } from '@/lib/booking-events';
import { getClientIp } from '@/lib/request-ip';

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
  // FIX 1 (IDOR): every caller must be authenticated.
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const queryUserId = searchParams.get('userId');
  const queryEmail = searchParams.get('email');

  try {
    if (await isAdminUser(session.user.id)) {
      // Admin may scope to another user; defaults to own.
      const bookings = await getBookingsByUser(
        queryUserId || session.user.id,
        queryEmail || session.user.email
      );
      return NextResponse.json({ bookings });
    }

    // Regular user: ONLY own bookings — query params are ignored, so a
    // client can never read another user's rows by guessing an id/email.
    const bookings = await getBookingsByUser(session.user.id, session.user.email);
    return NextResponse.json({ bookings });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const result = await checkRateLimit(ip, 'bookings', 10, 60_000);
  if (!result.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': String(Math.ceil(result.resetMs / 1000)) },
      }
    );
  }

  // Booking now requires an account (guest list writes back as user-owned).
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 5000) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const body = await request.json();
    const { classId, name, email, phone } = body;

    if (!classId || typeof classId !== 'string') {
      return NextResponse.json({ error: 'classId required' }, { status: 400 });
    }
    if (!name || typeof name !== 'string' || name.length > 200) {
      return NextResponse.json({ error: 'Valid name required' }, { status: 400 });
    }
    if (phone !== undefined && phone !== null && typeof phone !== 'string') {
      return NextResponse.json({ error: 'Invalid phone' }, { status: 400 });
    }

    // INTEGRITY: the booking email is ALWAYS the authenticated account email.
    // A client-supplied email that differs from the session is rejected with a
    // clear message instead of writing another person's address into the row.
    if (email !== undefined && email !== null) {
      if (typeof email !== 'string' || email.length > 254) {
        return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
      }
      if (email.trim().toLowerCase() !== session.user.email?.toLowerCase()) {
        return NextResponse.json(
          { error: 'Bookings must use your account email address.' },
          { status: 400 },
        );
      }
    }
    const guestEmail = session.user.email?.toLowerCase() || '';

    const scheduleClass = config.schedule.classes.find(c => c.id === classId);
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

    // FIX 2 (race condition / overbooking):
    // BEGIN -> pg_advisory_xact_lock(class+date) -> capacity count ->
    // guarded INSERT -> COMMIT, all on one connection.
    //
    // Why an advisory lock instead of `SELECT COUNT(*) ... FOR UPDATE`?
    // Postgres forbids locking clauses on aggregate queries, and with plain
    // READ COMMITTED two concurrent transactions would both count capacity-1
    // and both insert (TOCTOU). The xact advisory lock serializes bookings
    // per (class, date) slot so the second waiter always re-reads committed
    // rows. The INSERT's WHERE guard is defense-in-depth on top.
    const client = await getPool().connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        `${classId}:${dateStr}`,
      ]);

      const countResult = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM bookings
         WHERE class_id = $1 AND class_date = $2 AND status = $3`,
        [classId, dateStr, 'confirmed']
      );
      const currentBooked = Number(countResult.rows[0]?.cnt ?? 0);

      if (currentBooked >= scheduleClass.capacity) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'Class is fully booked. Please try another session.' },
          { status: 409 }
        );
      }

      // Uniqueness: one confirmed booking per user per class per date.
      // (Enforced in-transaction here AND by the partial unique index
      // bookings_user_class_date_uniq as defense-in-depth.)
      const duplicate = await client.query(
        `SELECT 1 FROM bookings
         WHERE user_id = $1 AND class_id = $2 AND class_date = $3 AND status = $4
         LIMIT 1`,
        [session.user.id, classId, dateStr, 'confirmed']
      );
      if (duplicate.rowCount && duplicate.rowCount > 0) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'You have already booked this class session.' },
          { status: 409 }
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
        ]
      );

      if (insertResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json(
          { error: 'Class is fully booked. Please try another session.' },
          { status: 409 }
        );
      }

      await client.query('COMMIT');

      const booking = insertResult.rows[0];
      const slots_left = Math.max(0, scheduleClass.capacity - (currentBooked + 1));

      // FIX 3: scarcity contract — frontend gets urgency trigger fields.
      const urgent_alert_token = slots_left <= 3;

      // FIX 4: Kafka pipeline (fire-and-forget; broker outage never fails a
      // committed booking). Pipeline: received -> preparing -> dispatched.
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
  } catch {
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
