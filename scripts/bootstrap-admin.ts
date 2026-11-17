/**
 * Admin bootstrap script — run once to promote allowlisted emails to admin.
 * Usage: npx tsx scripts/bootstrap-admin.ts
 *
 * SECURITY: Runtime auto-promotion (ADMIN_EMAILS matching at request time)
 * was removed from src/lib/admin.ts because anyone could sign up with an
 * allowlisted email and instantly become admin. Promotion is now a
 * deliberate, auditable operation performed by this script.
 *
 * Prereqs: the user must already exist (signed up at /signup). For each
 * ADMIN_EMAILS entry, this script sets role='admin' and writes an audit row.
 */
import { neon } from '@neondatabase/serverless';
import * as fs from 'fs';
import * as path from 'path';

function loadEnvValue(name: string): string {
  // Prefer root .env, fall back to backend/.env
  for (const rel of ['.env', path.join('backend', '.env')]) {
    const envPath = path.join(process.cwd(), rel);
    if (fs.existsSync(envPath)) {
      const match = fs.readFileSync(envPath, 'utf-8').match(new RegExp(`^${name}=(.+)$`, 'm'));
      if (match) return match[1].trim();
    }
  }
  return process.env[name] || '';
}

async function main() {
  const dbUrl = loadEnvValue('DATABASE_URL');
  if (!dbUrl) throw new Error('DATABASE_URL not found in .env or backend/.env');

  const emails = loadEnvValue('ADMIN_EMAILS')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (emails.length === 0) {
    console.error('ADMIN_EMAILS is empty. Add comma-separated emails to .env first.');
    process.exit(1);
  }

  const sql = neon(dbUrl);

  for (const email of emails) {
    const users = await sql`
      SELECT id, email FROM "user" WHERE lower(email) = ${email} LIMIT 1
    `;
    if (users.length === 0) {
      console.log(`✗ ${email}: user not found (they must sign up first)`);
      continue;
    }

    const user = users[0];
    await sql`
      UPDATE "user" SET role = 'admin' WHERE id = ${user.id}
    `;
    await sql`
      INSERT INTO audit_log (event, actor, resource, result, ip_address, request_id)
      VALUES ('ADMIN_PROMOTED', ${user.id}, ${user.email}, 'success', 'bootstrap-script', 'bootstrap-' || gen_random_uuid()::text)
    `;
    console.log(`✓ ${email} promoted to admin (audited)`);
  }

  console.log('Done.');
}

main().catch((error) => {
  console.error('Bootstrap failed:', error);
  process.exit(1);
});
