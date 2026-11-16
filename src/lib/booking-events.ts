import { ensureSchema, sql } from '@/lib/db';

export interface BookingEvent {
  bookingId: string;
  userId: string;
  classId: string;
  className: string;
  date: string;
}

export type BookingEventType = 'received' | 'preparing' | 'dispatched';

/**
 * Durable booking event outbox.
 *
 * This replaces the former in-memory Kafka mock. Events are committed to Neon
 * before the caller returns, so a downstream worker can process them without
 * losing the event when a serverless instance shuts down.
 */
export async function publishBookingEvent(
  event: BookingEvent,
  type: BookingEventType = 'received',
): Promise<boolean> {
  try {
    await ensureSchema();
    await sql`
      INSERT INTO booking_events (booking_id, user_id, class_id, class_name, class_date, event_type)
      VALUES (${event.bookingId}, ${event.userId}, ${event.classId}, ${event.className}, ${event.date}, ${type})
    `;
    return true;
  } catch {
    return false;
  }
}

export interface BookingEventRow {
  id: string;
  booking_id: string;
  user_id: string;
  class_id: string;
  class_name: string;
  class_date: string;
  event_type: BookingEventType;
  processed_at: string | null;
  created_at: string;
}

export async function getPendingBookingEvents(limit = 100): Promise<BookingEventRow[]> {
  await ensureSchema();
  return (await sql`
    SELECT id, booking_id, user_id, class_id, class_name,
           class_date::text AS class_date, event_type,
           processed_at::text AS processed_at, created_at::text AS created_at
    FROM booking_events
    WHERE processed_at IS NULL
    ORDER BY created_at ASC
    LIMIT ${limit}
  `) as unknown as BookingEventRow[];
}

export async function markBookingEventProcessed(id: string): Promise<void> {
  await ensureSchema();
  await sql`
    UPDATE booking_events
    SET processed_at = NOW()
    WHERE id = ${id}
  `;
}
