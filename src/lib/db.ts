import { neon, NeonQueryFunction } from '@neondatabase/serverless';

// Lazy initialization — avoids crashing during build when env vars aren't available
let _sql: NeonQueryFunction<boolean, boolean> | null = null;

function getSql(): NeonQueryFunction<boolean, boolean> {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('DATABASE_URL environment variable is required');
    }
    _sql = neon(url);
  }
  return _sql;
}

// Export lazy accessor — call sql() at runtime, not at module load time
// Use this pattern: const result = await sql`SELECT 1`;
export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  return getSql()(strings, ...values);
}

export async function ensureSchema() {
  const db = getSql();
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

  // Account deletion requests table
  await db`
    CREATE TABLE IF NOT EXISTS deletion_requests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  source: string;
  created_at: string;
}

export async function insertLead(
  lead: Omit<Lead, 'id' | 'created_at'>
): Promise<Lead> {
  const db = getSql();
  const rows = await db`
    INSERT INTO leads (name, email, phone, source)
    VALUES (${lead.name}, ${lead.email}, ${lead.phone ?? null}, ${lead.source})
    RETURNING id, name, email, phone, source, created_at::text AS created_at
  `;
  return (rows as unknown as Lead[])[0];
}

export async function getLeads(limit = 50): Promise<Lead[]> {
  const db = getSql();
  const rows = await db`
    SELECT id, name, email, phone, source, created_at::text AS created_at
    FROM leads
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;
  return rows as Lead[];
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
    SET status = 'completed', completed_at = NOW()
    WHERE user_id = ${userId} AND status = 'pending'
  `;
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
