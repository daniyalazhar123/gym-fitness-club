import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

// Lazy initialization — avoids crashing during build when env vars aren't available
let _sql: NeonQueryFunction<boolean, boolean> | null = null;
let _schemaInitPromise: Promise<void> | null = null;

function getDbUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is required');
  }
  return url;
}

function getRawSql(): NeonQueryFunction<boolean, boolean> {
  if (!_sql) {
    _sql = neon(getDbUrl());
  }
  return _sql;
}

// Schema initialization is memoized so DDL runs once per process and is
// retried after a failure. DDL errors are logged loudly but do not reject:
// tables usually pre-exist and queries must keep working.
function ensureSchemaReady(): Promise<void> {
  if (!_schemaInitPromise) {
    _schemaInitPromise = ensureSchema().catch((error) => {
      _schemaInitPromise = null;
      console.error('[db] ensureSchema failed — continuing without schema init:', error);
    });
  }
  return _schemaInitPromise;
}

function getSql(): NeonQueryFunction<boolean, boolean> {
  if (_sql) return _sql;
  const raw = getRawSql();
  const proxy = new Proxy(raw, {
    apply(target, thisArg, args) {
      // Every query waits for schema DDL, closing the cold-start race where
      // requests used to execute before CREATE TABLE IF NOT EXISTS completed.
      return ensureSchemaReady().then(() => Reflect.apply(target, thisArg, args));
    },
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value === 'function' && prop !== 'then') {
        return (...args: unknown[]) =>
          ensureSchemaReady().then(() => (value as (...a: unknown[]) => unknown).apply(target, args));
      }
      return value;
    },
  });
  _sql = proxy as unknown as NeonQueryFunction<boolean, boolean>;
  // Kick off DDL immediately; queries above wait on the same promise.
  void ensureSchemaReady();
  return _sql;
}

// Export lazy accessor — call sql() at runtime, not at module load time
// Use this pattern: const result = await sql`SELECT 1`;
export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  return getSql()(strings, ...values);
}

export async function ensureSchema() {
  const db = getRawSql();
  await db`
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      source TEXT NOT NULL DEFAULT 'contact_form',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  // The contact form collects a message; persist it (column added for
  // pre-existing deployments via IF NOT EXISTS).
  await db`
    ALTER TABLE leads ADD COLUMN IF NOT EXISTS message TEXT
  `;
  // Structured extras collected by the join funnel (dob, emergency contact,
  // goals, injuries) so staff never lose what members typed in.
  await db`
    ALTER TABLE leads ADD COLUMN IF NOT EXISTS metadata JSONB
  `;
  // Account deletion matches leads by email case-insensitively; this index
  // keeps that lookup on an index scan instead of a sequential scan.
  await db`
    CREATE INDEX IF NOT EXISTS leads_email_lower_idx ON leads (lower(email))
  `;

  // Audit log table for security events
  await db`
    CREATE TABLE IF NOT EXISTS audit_log (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      event TEXT NOT NULL,
      actor TEXT,
      resource TEXT,
      result TEXT NOT NULL DEFAULT 'success',
      ip_address TEXT,
      request_id TEXT,
      metadata JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  // Admin views list audit rows newest-first.
  await db`
    CREATE INDEX IF NOT EXISTS audit_log_created_at_idx ON audit_log (created_at DESC)
  `;

  // Account deletion requests table. Email is nullable: it is scrubbed to
  // NULL once the deletion completes so the request record carries no PII.
  await db`
    CREATE TABLE IF NOT EXISTS deletion_requests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      email TEXT,
      requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `;
  // Pre-existing deployments created this column NOT NULL; relax it. Running
  // DROP NOT NULL on an already-nullable column is a no-op.
  await db`
    ALTER TABLE deletion_requests ALTER COLUMN email DROP NOT NULL
  `;
  // Scrub emails from deletion requests that completed before this change.
  await db`
    UPDATE deletion_requests SET email = NULL WHERE status = 'completed' AND email IS NOT NULL
  `;

  // Postgres-backed rate limiter shared by all serverless instances.
  await db`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      count INTEGER NOT NULL DEFAULT 0
    )
  `;
  await db`
    CREATE INDEX IF NOT EXISTS rate_limits_window_start_idx
    ON rate_limits (window_start)
  `;

  // Durable booking event outbox (replaces the former in-memory Kafka mock).
  await db`
    CREATE TABLE IF NOT EXISTS booking_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      booking_id UUID NOT NULL,
      user_id TEXT NOT NULL,
      class_id TEXT NOT NULL,
      class_name TEXT NOT NULL,
      class_date DATE NOT NULL,
      event_type TEXT NOT NULL DEFAULT 'received'
        CHECK (event_type IN ('received', 'preparing', 'dispatched')),
      processed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await db`
    CREATE INDEX IF NOT EXISTS booking_events_pending_idx
    ON booking_events (created_at)
    WHERE processed_at IS NULL
  `;

  // Newsletter subscribers table (double opt-in columns added for
  // pre-existing deployments via IF NOT EXISTS).
  await db`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'newsletter_form',
      ip_address TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      confirm_token TEXT UNIQUE,
      confirmed_at TIMESTAMPTZ,
      unsubscribed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await db`
    CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_idx
    ON newsletter_subscribers (email)
  `;
  await db`
    ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'
  `;
  await db`
    ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirm_token TEXT UNIQUE
  `;
  await db`
    ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ
  `;
  await db`
    ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ
  `;

  // Bookings table
  await db`
    CREATE TABLE IF NOT EXISTS bookings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT,
      guest_email TEXT,
      class_id TEXT NOT NULL,
      class_name TEXT NOT NULL,
      class_date DATE NOT NULL,
      class_time TIME NOT NULL,
      trainer TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await db`
    CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON bookings (user_id)
  `;
  await db`
    CREATE INDEX IF NOT EXISTS bookings_guest_email_idx ON bookings (guest_email)
  `;
  await db`
    CREATE INDEX IF NOT EXISTS bookings_class_date_idx ON bookings (class_date)
  `;
  // One confirmed booking per user per class per date (partial unique index —
  // cancels clear status, allowing re-booking).
  await db`
    CREATE UNIQUE INDEX IF NOT EXISTS bookings_user_class_date_uniq
    ON bookings (user_id, class_id, class_date)
    WHERE status = 'confirmed'
  `;

  // Memberships table
  await db`
    CREATE TABLE IF NOT EXISTS memberships (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT UNIQUE,
      email TEXT,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      plan TEXT NOT NULL CHECK (plan IN ('essential', 'performance', 'elite')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'cancelled', 'past_due', 'unpaid')),
      billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual')),
      current_period_end TIMESTAMPTZ,
      price_cents INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE,
      next_billing_date DATE,
      payment_method TEXT,
      payment_last_four TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await db`
    CREATE INDEX IF NOT EXISTS memberships_user_id_idx ON memberships (user_id)
  `;
  await db`
    CREATE INDEX IF NOT EXISTS memberships_email_idx ON memberships (email)
  `;
  await db`
    CREATE INDEX IF NOT EXISTS memberships_status_idx ON memberships (status)
  `;
  await db`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM pg_indexes
        WHERE schemaname = 'public'
          AND indexname = 'memberships_stripe_sub_id_idx'
          AND indexdef NOT ILIKE 'CREATE UNIQUE INDEX%'
      ) THEN
        DROP INDEX public.memberships_stripe_sub_id_idx;
      END IF;
    END $$;
  `;
  await db`
    CREATE UNIQUE INDEX IF NOT EXISTS memberships_stripe_sub_id_idx ON memberships (stripe_subscription_id)
  `;

  // Stripe webhook idempotency table (at-least-once delivery protection)
  await db`
    CREATE TABLE IF NOT EXISTS stripe_webhook_events (
      event_id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      processed_at TIMESTAMPTZ
    )
  `;

  // Better Auth creates the "user" table; add the role column when present.
  await db`
    DO $$
    BEGIN
      IF to_regclass('public."user"') IS NOT NULL THEN
        ALTER TABLE "user" ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'member';
      END IF;
    END $$;
  `;


}

export type UserRole = 'member' | 'admin';

export async function ensureUserRoleColumn(): Promise<void> {
  const db = getSql();
  await db`
    DO $$
    BEGIN
      IF to_regclass('public."user"') IS NOT NULL THEN
        ALTER TABLE "user" ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'member';
      END IF;
    END $$;
  `;
}

export async function getUserRole(userId: string): Promise<UserRole> {
  await ensureUserRoleColumn();
  const db = getSql();
  const rows = (await db`
    SELECT role FROM "user" WHERE id = ${userId} LIMIT 1
  `) as unknown as { role?: string }[];
  return rows[0]?.role === 'admin' ? 'admin' : 'member';
}

export async function setUserRole(userId: string, role: UserRole): Promise<void> {
  await ensureUserRoleColumn();
  const db = getSql();
  await db`
    UPDATE "user" SET role = ${role}, "updatedAt" = NOW() WHERE id = ${userId}
  `;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message?: string | null;
  metadata?: Record<string, unknown> | null;
  source: string;
  created_at: string;
}

export async function insertLead(
  lead: Omit<Lead, 'id' | 'created_at'>
): Promise<Lead> {
  const db = getSql();
  const rows = await db`
    INSERT INTO leads (name, email, phone, message, metadata, source)
    VALUES (
      ${lead.name},
      ${lead.email},
      ${lead.phone ?? null},
      ${lead.message ?? null},
      ${lead.metadata ? JSON.stringify(lead.metadata) : null}::jsonb,
      ${lead.source}
    )
    RETURNING id, name, email, phone, message, metadata, source, created_at::text AS created_at
  `;
  return (rows as unknown as Lead[])[0];
}

export async function getLeads(limit = 50): Promise<Lead[]> {
  const db = getSql();
  const rows = await db`
    SELECT id, name, email, phone, message, metadata, source, created_at::text AS created_at
    FROM leads
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as Lead[];
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  ip_address?: string;
  status: 'pending' | 'confirmed' | 'unsubscribed';
  confirm_token?: string | null;
  confirmed_at?: string | null;
  unsubscribed_at?: string | null;
  created_at: string;
}

export async function insertNewsletterSubscriber(
  subscriber: Omit<NewsletterSubscriber, 'id' | 'created_at' | 'status' | 'confirmed_at' | 'unsubscribed_at'> & {
    status?: 'pending' | 'confirmed';
  }
): Promise<NewsletterSubscriber> {
  const db = getSql();
  const rows = await db`
    INSERT INTO newsletter_subscribers (email, source, ip_address, status, confirm_token)
    VALUES (
      ${subscriber.email},
      ${subscriber.source},
      ${subscriber.ip_address ?? null},
      ${subscriber.status ?? 'pending'},
      ${subscriber.confirm_token ?? null}
    )
    ON CONFLICT (email) DO UPDATE SET
      source = EXCLUDED.source,
      ip_address = EXCLUDED.ip_address,
      status = 'pending',
      confirm_token = EXCLUDED.confirm_token,
      confirmed_at = NULL,
      unsubscribed_at = NULL
    RETURNING id, email, source, ip_address, status, confirm_token, confirmed_at::text AS confirmed_at, unsubscribed_at::text AS unsubscribed_at, created_at::text AS created_at
  `;
  return (rows as unknown as NewsletterSubscriber[])[0];
}

export async function confirmNewsletterSubscriber(
  token: string
): Promise<NewsletterSubscriber | null> {
  const db = getSql();
  const rows = await db`
    UPDATE newsletter_subscribers
    SET status = 'confirmed', confirmed_at = NOW(), unsubscribed_at = NULL
    WHERE confirm_token = ${token} AND status <> 'unsubscribed'
    RETURNING id, email, source, ip_address, status, confirmed_at::text AS confirmed_at, created_at::text AS created_at
  `;
  return (rows as unknown as NewsletterSubscriber[])[0] ?? null;
}

export async function unsubscribeNewsletterSubscriber(
  token: string
): Promise<NewsletterSubscriber | null> {
  const db = getSql();
  const rows = await db`
    UPDATE newsletter_subscribers
    SET status = 'unsubscribed', unsubscribed_at = NOW()
    WHERE confirm_token = ${token}
    RETURNING id, email, source, status, unsubscribed_at::text AS unsubscribed_at, created_at::text AS created_at
  `;
  return (rows as unknown as NewsletterSubscriber[])[0] ?? null;
}

export async function getNewsletterSubscribers(limit = 50): Promise<NewsletterSubscriber[]> {
  const db = getSql();
  const rows = await db`
    SELECT id, email, source, ip_address, status, confirmed_at::text AS confirmed_at, unsubscribed_at::text AS unsubscribed_at, created_at::text AS created_at
    FROM newsletter_subscribers
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as NewsletterSubscriber[];
}

export interface Booking {
  id: string;
  user_id: string | null;
  guest_email: string;
  class_id: string;
  class_name: string;
  class_date: string;
  class_time: string;
  trainer: string;
  location: string;
  status: string;
  created_at: string;
}

export async function insertBooking(booking: Omit<Booking, 'id' | 'created_at'>): Promise<Booking> {
  const db = getSql();
  const rows = await db`
    INSERT INTO bookings (user_id, guest_email, class_id, class_name, class_date, class_time, trainer, location, status)
    VALUES (${booking.user_id ?? null}, ${booking.guest_email}, ${booking.class_id}, ${booking.class_name}, ${booking.class_date}, ${booking.class_time}, ${booking.trainer}, ${booking.location}, ${booking.status})
    RETURNING id, user_id, guest_email, class_id, class_name, class_date, class_time, trainer, location, status, created_at::text AS created_at
  `;
  return (rows as unknown as Booking[])[0];
}

export async function getBookingsByUser(
  userId: string,
  options?: { email?: string; emailVerified?: boolean },
  limit = 50,
): Promise<Booking[]> {
  const db = getSql();
  // SECURITY (Rule 12): Never match guest_email unless email ownership is
  // cryptographically verified AND the guest booking has no owner user_id.
  if (options?.email && options.emailVerified === true) {
    const verifiedEmail = options.email.trim().toLowerCase();
    const rows = await db`
      SELECT id, user_id, guest_email, class_id, class_name, class_date, class_time, trainer, location, status, created_at::text AS created_at
      FROM bookings
      WHERE user_id = ${userId}
         OR (user_id IS NULL AND lower(guest_email) = ${verifiedEmail})
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
    return rows as Booking[];
  }

  const rows = await db`
    SELECT id, user_id, guest_email, class_id, class_name, class_date, class_time, trainer, location, status, created_at::text AS created_at
    FROM bookings
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as Booking[];
}

export async function cancelBookingForUser(bookingId: string, userId: string): Promise<Booking | null> {
  const db = getSql();
  const rows = (await db`
    UPDATE bookings
    SET status = 'cancelled'
    WHERE id = ${bookingId}::uuid AND user_id = ${userId} AND status = 'confirmed'
    RETURNING id, user_id, guest_email, class_id, class_name,
              class_date::text AS class_date, class_time::text AS class_time,
              trainer, location, status, created_at::text AS created_at
  `) as unknown as Booking[];
  return rows[0] ?? null;
}

export async function getBookingCountForClass(class_id: string, date: string): Promise<number> {
  const db = getSql();
  const rows = (await db`
    SELECT COUNT(*)::int as cnt FROM bookings
    WHERE class_id = ${class_id} AND class_date = ${date} AND status = 'confirmed'
  `) as any;
  return Number(rows[0]?.cnt ?? 0);
}

// ─── Memberships ───

export type MembershipPlan = 'essential' | 'performance' | 'elite';
export type MembershipStatus = 'active' | 'inactive' | 'expired' | 'cancelled' | 'past_due' | 'unpaid';
export type BillingCycle = 'monthly' | 'annual';

export interface Membership {
  id: string;
  user_id: string | null;
  email: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: MembershipPlan;
  status: MembershipStatus;
  billing_cycle: BillingCycle;
  current_period_end: string | null;
  price_cents: number;
  start_date: string;
  end_date: string | null;
  next_billing_date: string | null;
  payment_method: string | null;
  payment_last_four: string | null;
  created_at: string;
  updated_at: string;
}

// Plan pricing in cents
export const MEMBERSHIP_PRICING: Record<MembershipPlan, Record<BillingCycle, number>> = {
  essential: { monthly: 7900, annual: 79000 },
  performance: { monthly: 14900, annual: 149000 },
  elite: { monthly: 29900, annual: 299000 },
};

export function getMembershipPrice(plan: MembershipPlan, billingCycle: BillingCycle): number {
  return MEMBERSHIP_PRICING[plan]?.[billingCycle] ?? 0;
}

export function formatMembershipPrice(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

export async function getMembershipByUserId(userId: string): Promise<Membership | null> {
  const db = getSql();
  const rows = (await db`
    SELECT id, user_id, email, stripe_customer_id, stripe_subscription_id,
           plan, status, billing_cycle, current_period_end,
           price_cents, start_date::text AS start_date, end_date::text AS end_date,
           next_billing_date::text AS next_billing_date,
           payment_method, payment_last_four,
           created_at::text AS created_at, updated_at::text AS updated_at
    FROM memberships
    WHERE user_id = ${userId}
  `) as any;
  if (!rows || rows.length === 0) {
    return null;
  }
  return rows[0] as Membership;
}

export async function updateMembershipStatus(
  userId: string,
  status: MembershipStatus
): Promise<Membership | null> {
  const db = getSql();
  const rows = (await db`
    UPDATE memberships
    SET status = ${status}, updated_at = NOW()
    WHERE user_id = ${userId}
    RETURNING id, user_id, plan, status, billing_cycle, price_cents,
              start_date::text AS start_date, end_date::text AS end_date,
              next_billing_date::text AS next_billing_date,
              payment_method, payment_last_four,
              created_at::text AS created_at, updated_at::text AS updated_at
  `) as any;
  if (!rows || rows.length === 0) {
    return null;
  }
  return rows[0] as Membership;
}

export async function getAllMemberships(limit = 100): Promise<Membership[]> {
  const db = getSql();
  const rows = (await db`
    SELECT id, user_id, email, stripe_customer_id, stripe_subscription_id,
           plan, status, billing_cycle, current_period_end,
           price_cents, start_date::text AS start_date, end_date::text AS end_date,
           next_billing_date::text AS next_billing_date,
           payment_method, payment_last_four,
           created_at::text AS created_at, updated_at::text AS updated_at
    FROM memberships
    ORDER BY created_at DESC
    LIMIT ${limit}
  `) as any;
  return rows as Membership[];
}

// ─── Stripe Webhook Helpers ───

export async function claimStripeWebhookEvent(
  eventId: string,
  eventType: string,
): Promise<boolean> {
  const db = getSql();
  const rows = (await db`
    INSERT INTO stripe_webhook_events (event_id, event_type, processed_at)
    VALUES (${eventId}, ${eventType}, NOW())
    ON CONFLICT (event_id) DO NOTHING
    RETURNING event_id
  `) as unknown as { event_id: string }[];
  return rows.length > 0;
}

export async function releaseStripeWebhookEvent(eventId: string): Promise<void> {
  const db = getSql();
  await db`
    DELETE FROM stripe_webhook_events WHERE event_id = ${eventId}
  `;
}

export async function cancelMembershipBySubscriptionId(subscriptionId: string): Promise<void> {
  const db = getSql();
  await db`
    UPDATE memberships
    SET status = 'cancelled', updated_at = NOW()
    WHERE stripe_subscription_id = ${subscriptionId}
  `;
}

export async function markMembershipPastDueBySubscriptionId(subscriptionId: string): Promise<void> {
  const db = getSql();
  await db`
    UPDATE memberships
    SET status = 'past_due', updated_at = NOW()
    WHERE stripe_subscription_id = ${subscriptionId}
  `;
}

export async function upsertMembershipFromStripeCustomer(customerId: string, email: string): Promise<void> {
  const db = getSql();
  await db`
    UPDATE memberships
    SET email = ${email}, updated_at = NOW()
    WHERE stripe_customer_id = ${customerId}
  `;
}

export async function upsertMembershipFromSubscription(
  subscriptionId: string,
  data: {
    user_id?: string | null;
    customer_id: string | null;
    email: string | null;
    plan: MembershipPlan;
    status: MembershipStatus;
    billing_cycle: BillingCycle;
    current_period_end: string | null;
    price_cents: number;
    start_date: string;
    end_date: string | null;
    next_billing_date: string | null;
    payment_last_four: string | null;
  }
): Promise<Membership | null> {
  const db = getSql();

  // Prevent UniqueViolationError on memberships_user_id_key when an existing
  // user cancels and later re-subscribes with a brand-new subscription ID.
  if (data.user_id) {
    const existingByUser = (await db`
      SELECT * FROM memberships WHERE user_id = ${data.user_id} LIMIT 1
    `) as any;
    if (existingByUser && existingByUser.length > 0) {
      const row = existingByUser[0];
      await db`
        DELETE FROM memberships
        WHERE stripe_subscription_id = ${subscriptionId}
          AND id <> ${row.id}::uuid
          AND user_id IS NULL
      `;
      const result = (await db`
        UPDATE memberships
        SET
          email = ${data.email ?? row.email},
          stripe_customer_id = ${data.customer_id ?? row.stripe_customer_id},
          stripe_subscription_id = ${subscriptionId},
          plan = ${data.plan},
          status = ${data.status},
          billing_cycle = ${data.billing_cycle},
          current_period_end = ${data.current_period_end},
          price_cents = ${data.price_cents},
          start_date = ${data.start_date},
          end_date = ${data.end_date},
          next_billing_date = ${data.next_billing_date},
          payment_last_four = ${data.payment_last_four ?? row.payment_last_four},
          updated_at = NOW()
        WHERE user_id = ${data.user_id}
        RETURNING id, user_id, email, stripe_customer_id, stripe_subscription_id,
                  plan, status, billing_cycle, current_period_end,
                  price_cents, start_date::text AS start_date, end_date::text AS end_date,
                  next_billing_date::text AS next_billing_date,
                  payment_method, payment_last_four,
                  created_at::text AS created_at, updated_at::text AS updated_at
      `) as any;
      return result[0] as Membership;
    }
  }

  // Find by Stripe subscription ID
  const existing = (await db`
    SELECT * FROM memberships WHERE stripe_subscription_id = ${subscriptionId} LIMIT 1
  `) as any;

  if (existing && existing.length > 0) {
    const row = existing[0];
    const result = (await db`
      UPDATE memberships
      SET
        user_id = ${data.user_id ?? row.user_id},
        email = ${data.email ?? row.email},
        stripe_customer_id = ${data.customer_id ?? row.stripe_customer_id},
        plan = ${data.plan},
        status = ${data.status},
        billing_cycle = ${data.billing_cycle},
        current_period_end = ${data.current_period_end},
        price_cents = ${data.price_cents},
        start_date = ${data.start_date},
        end_date = ${data.end_date},
        next_billing_date = ${data.next_billing_date},
        payment_last_four = ${data.payment_last_four ?? row.payment_last_four},
        updated_at = NOW()
      WHERE id = ${row.id}
      RETURNING id, user_id, email, stripe_customer_id, stripe_subscription_id,
                plan, status, billing_cycle, current_period_end,
                price_cents, start_date::text AS start_date, end_date::text AS end_date,
                next_billing_date::text AS next_billing_date,
                payment_method, payment_last_four,
                created_at::text AS created_at, updated_at::text AS updated_at
    `) as any;
    return result[0] as Membership;
  }

  // Create new membership from subscription
  const rows = (await db`
    INSERT INTO memberships (
      user_id, email, stripe_customer_id, stripe_subscription_id,
      plan, status, billing_cycle, current_period_end,
      price_cents, start_date, end_date, next_billing_date,
      payment_last_four
    )
    VALUES (
      ${data.user_id ?? null}, ${data.email}, ${data.customer_id}, ${subscriptionId},
      ${data.plan}, ${data.status}, ${data.billing_cycle}, ${data.current_period_end},
      ${data.price_cents}, ${data.start_date}, ${data.end_date}, ${data.next_billing_date},
      ${data.payment_last_four}
    )
    ON CONFLICT (stripe_subscription_id) DO UPDATE SET
      user_id = COALESCE(EXCLUDED.user_id, memberships.user_id),
      email = COALESCE(EXCLUDED.email, memberships.email),
      stripe_customer_id = COALESCE(EXCLUDED.stripe_customer_id, memberships.stripe_customer_id),
      plan = EXCLUDED.plan,
      status = EXCLUDED.status,
      billing_cycle = EXCLUDED.billing_cycle,
      current_period_end = EXCLUDED.current_period_end,
      price_cents = EXCLUDED.price_cents,
      start_date = EXCLUDED.start_date,
      end_date = EXCLUDED.end_date,
      next_billing_date = EXCLUDED.next_billing_date,
      payment_last_four = COALESCE(EXCLUDED.payment_last_four, memberships.payment_last_four),
      updated_at = NOW()
    RETURNING id, user_id, email, stripe_customer_id, stripe_subscription_id,
              plan, status, billing_cycle, current_period_end,
              price_cents, start_date::text AS start_date, end_date::text AS end_date,
              next_billing_date::text AS next_billing_date,
              payment_method, payment_last_four,
              created_at::text AS created_at, updated_at::text AS updated_at
  `) as any;
  return rows[0] as Membership;
}

// ─── Audit Logging ───

export interface AuditEvent {
  event: string;
  actor?: string;
  resource?: string;
  result?: 'success' | 'failure' | 'denied';
  ip_address?: string;
  request_id?: string;
  metadata?: Record<string, unknown>;
}

export async function logAuditEvent(audit: AuditEvent): Promise<void> {
  try {
    const db = getSql();
    await db`
      INSERT INTO audit_log (event, actor, resource, result, ip_address, request_id, metadata)
      VALUES (
        ${audit.event},
        ${audit.actor ?? null},
        ${audit.resource ?? null},
        ${audit.result ?? 'success'},
        ${audit.ip_address ?? null},
        ${audit.request_id ?? null},
        ${audit.metadata ? JSON.stringify(audit.metadata) : null}::jsonb
      )
    `;
  } catch {
    // Audit logging should never crash the request
    // In production, this should be sent to an error tracking service
  }
}

export async function getAuditEvents(limit = 100): Promise<Record<string, unknown>[]> {
  const db = getSql();
  const rows = await db`
    SELECT id, event, actor, resource, result, ip_address, request_id, metadata, created_at::text AS created_at
    FROM audit_log
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as Record<string, unknown>[];
}

// ─── Account Deletion ───

/**
 * Live class availability: confirmed booking counts per (class, date) for
 * the next 7 days. Public data (aggregate counts only, no PII) used by the
 * classes page so displayed fill levels reflect the database, not static
 * demo numbers.
 */
export async function getClassAvailability(): Promise<Record<string, number>> {
  const db = getSql();
  const rows = (await db`
    SELECT class_id, class_date::text AS date, COUNT(*)::int AS booked
    FROM bookings
    WHERE status = 'confirmed'
      AND class_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 7
    GROUP BY class_id, class_date
  `) as unknown as { class_id: string; date: string; booked: number }[];
  const availability: Record<string, number> = {};
  for (const row of rows) {
    availability[`${row.class_id}:${row.date}`] = row.booked;
  }
  return availability;
}

export async function requestAccountDeletion(userId: string, email: string): Promise<{ id: string }> {
  const db = getSql();
  const rows = await db`
    INSERT INTO deletion_requests (user_id, email)
    VALUES (${userId}, ${email})
    RETURNING id::text AS id
  `;
  return (rows as unknown as { id: string }[])[0];
}

export async function completeAccountDeletion(userId: string): Promise<void> {
  const db = getSql();
  await db`
    UPDATE deletion_requests
    SET status = 'completed', completed_at = NOW(), email = NULL
    WHERE user_id = ${userId} AND status = 'pending'
  `;
}

/**
 * Immediate, transactional erasure of everything belonging to one user.
 * The user's own dashboard triggers this after an explicit confirmation.
 * Stripe subscription cancellation happens BEFORE this runs (see
 * /api/account/delete) so a member is never deleted while still billed.
 * Audit rows are intentionally retained (system event log, user id only).
 */
export async function deleteAccountData(
  userId: string,
  options?: { email?: string | null; emailVerified?: boolean },
): Promise<void> {
  const db = getSql();
  const canDeleteEmailRecords = Boolean(
    userId && options?.email && options.emailVerified === true,
  );
  const verifiedEmail = canDeleteEmailRecords ? options!.email!.trim() : null;

  await db.transaction((tx) => [
    tx`DELETE FROM bookings WHERE user_id = ${userId}`,
    tx`DELETE FROM booking_events WHERE user_id = ${userId}`,
    tx`DELETE FROM memberships WHERE user_id = ${userId}`,
    ...(verifiedEmail
      ? [
          tx`DELETE FROM newsletter_subscribers WHERE lower(email) = lower(${verifiedEmail})`,
          tx`DELETE FROM leads WHERE lower(email) = lower(${verifiedEmail})`,
        ]
      : []),
    // Better-auth owned tables (sessions/accounts reference the user).
    tx`DELETE FROM session WHERE "userId" = ${userId}`,
    tx`DELETE FROM account WHERE "userId" = ${userId}`,
    tx`DELETE FROM "user" WHERE id = ${userId}`,
    // Close out any pending deletion request, scrubbing its email (no PII
    // survives an approved erasure).
    tx`
      UPDATE deletion_requests
      SET status = 'completed', completed_at = NOW(), email = NULL
      WHERE user_id = ${userId} AND status = 'pending'
    `,
  ]);
}

// ─── Health Check ───

export async function checkDatabaseHealth(): Promise<{ healthy: boolean; latencyMs: number }> {
  const start = Date.now();
  try {
    const db = getSql();
    await db`SELECT 1`;
    return { healthy: true, latencyMs: Date.now() - start };
  } catch {
    return { healthy: false, latencyMs: Date.now() - start };
  }
}
