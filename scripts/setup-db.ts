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

  // Newsletter subscribers table
  await sql`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'newsletter_form',
      ip_address TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_idx
    ON newsletter_subscribers (email)
  `;
  console.log('  ✓ newsletter_subscribers');

  // Bookings table
  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT,
      guest_email TEXT NOT NULL,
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
  await sql`CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON bookings (user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS bookings_guest_email_idx ON bookings (guest_email)`;
  await sql`CREATE INDEX IF NOT EXISTS bookings_class_date_idx ON bookings (class_date)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS bookings_user_class_date_uniq ON bookings (user_id, class_id, class_date) WHERE status = 'confirmed'`;
  console.log('  ✓ bookings');

  console.log('\nAll tables created successfully!');
}

main().catch(err => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
