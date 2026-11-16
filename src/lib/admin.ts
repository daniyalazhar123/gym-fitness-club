import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getUserRole, logAuditEvent, setUserRole } from '@/lib/db';
import { getClientIp } from '@/lib/request-ip';

// Bootstrap allowlist. The authoritative role is stored in the database.
const BOOTSTRAP_ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export function isBootstrapAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  return BOOTSTRAP_ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function isAdminUser(
  userId: string,
  email?: string | null,
): Promise<boolean> {
  const role = await getUserRole(userId);
  if (role === 'admin') return true;

  if (isBootstrapAdminEmail(email)) {
    await setUserRole(userId, 'admin');
    return true;
  }

  return false;
}

/**
 * Server-side admin guard for every admin API route.
 */
export async function requireAdmin(
  request: NextRequest,
  resource?: string,
): Promise<{ userId: string; email: string } | NextResponse> {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  if (!(await isAdminUser(session.user.id, session.user.email))) {
    const ip = getClientIp(request);
    await logAuditEvent({
      event: 'ADMIN_ACCESS_DENIED',
      actor: session.user.id,
      resource: resource || 'admin',
      result: 'denied',
      ip_address: ip,
    });
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  return { userId: session.user.id, email: session.user.email };
}
