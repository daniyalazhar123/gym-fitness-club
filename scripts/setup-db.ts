/**
 * Database setup script - run once to create all application tables.
 * Usage: npx tsx scripts/setup-db.ts
 */
import { neon } from '@neondatabase/serverless';
import * as fs from 'fs';
import * as path from 'path';

// Load DATABASE_URL from backend/.env
function loadDbUrl(): string {
  const envPath = path.join(process.cwd(), 'backend', '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('backend/.env not found. Copy .env.example to .env and fill in DATABASE_URL.');
  }
  const content = fs.readFileSync(envPath, 'utf-8');
  const match = content.match(/^DATABASE_URL=(.+)$/m);
  if (!match) throw new Error('DATABASE_URL not found in backend/.env');
  return match[1].trim();
}

async function main() {
  const dbUrl = loadDbUrl();
  console.log('Connecting to database...');
  const sql = neon(dbUrl);

  console.log('Creating tables...');

  // Leads table
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT,
      source TEXT NOT NULL DEFAULT 'contact_form',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    ALTER TABLE leads ADD COLUMN IF NOT EXISTS message TEXT
  `;
  await sql`
    ALTER TABLE leads ADD COLUMN IF NOT EXISTS metadata JSONB
  `;
  console.log('  ✓ leads');

  // Audit log table
  await sql`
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
  console.log('  ✓ audit_log');

  // Account deletion requests table
  await sql`
    CREATE TABLE IF NOT EXISTS deletion_requests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `;
  console.log('  ✓ deletion_requests');

  // Newsletter subscribers table (double opt-in)
  await sql`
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
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_idx
    ON newsletter_subscribers (email)
  `;
  // Opt-in columns for pre-existing deployments
  await sql`ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'`;
  await sql`ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirm_token TEXT UNIQUE`;
  await sql`ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ`;
  await sql`ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ`;
  console.log('  ✓ newsletter_subscribers');

  // Postgres-backed rate limiter shared by all serverless instances
  await sql`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      count INTEGER NOT NULL DEFAULT 0
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS rate_limits_window_start_idx ON rate_limits (window_start)`;
  console.log('  ✓ rate_limits');

  // Durable booking event outbox
  await sql`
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
  await sql`CREATE INDEX IF NOT EXISTS booking_events_pending_idx ON booking_events (processed_at) WHERE processed_at IS NULL`;
  console.log('  ✓ booking_events');

  // Stripe webhook idempotency (mirror of backend/database.py)
  await sql`
    CREATE TABLE IF NOT EXISTS stripe_webhook_events (
      event_id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      processed_at TIMESTAMPTZ
    )
  `;
  console.log('  ✓ stripe_webhook_events');

  // Memberships table (Stripe-backed; mirror of backend/database.py)
  await sql`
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
  await sql`CREATE INDEX IF NOT EXISTS memberships_user_id_idx ON memberships (user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS memberships_email_idx ON memberships (email)`;
  await sql`CREATE INDEX IF NOT EXISTS memberships_status_idx ON memberships (status)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS memberships_stripe_sub_id_idx ON memberships (stripe_subscription_id)`;
  console.log('  ✓ memberships');

  console.log('\nAll tables created successfully!');
}

main().catch(err => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
