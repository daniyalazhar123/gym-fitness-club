import { ensureSchema, sql } from '@/lib/db';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetMs: number;
  unavailable?: boolean;
}

let cleanupCounter = 0;

/**
 * Postgres-backed fixed-window rate limiter.
 *
 * The limiter lives in Neon so it works across Vercel serverless instances
 * and Cloud Run replicas. It fails closed: if the database cannot be reached,
 * callers receive allowed=false rather than silently disabling protection.
 */
export async function checkRateLimit(
  identity: string,
  route: string,
  limit: number = 30,
  windowMs: number = 60_000,
): Promise<RateLimitResult> {
  const safeIdentity = identity.slice(0, 200) || 'unknown';
  const safeRoute = route.slice(0, 100) || 'default';
  const key = `${safeRoute}:${safeIdentity}`;
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  try {
    await ensureSchema();
    const rows = (await sql`
      INSERT INTO rate_limits (key, window_start, count)
      VALUES (${key}, NOW(), 1)
      ON CONFLICT (key) DO UPDATE SET
        count = CASE
          WHEN rate_limits.window_start <= NOW() - make_interval(secs => ${windowSeconds})
          THEN 1
          ELSE rate_limits.count + 1
        END,
        window_start = CASE
          WHEN rate_limits.window_start <= NOW() - make_interval(secs => ${windowSeconds})
          THEN NOW()
          ELSE rate_limits.window_start
        END
      RETURNING count,
        GREATEST(
          0,
          EXTRACT(EPOCH FROM (
            window_start + make_interval(secs => ${windowSeconds}) - NOW()
          )) * 1000
        )::int AS reset_ms
    `) as unknown as Array<{ count: number; reset_ms: number }>;

    const row = rows[0];
    const count = Number(row?.count ?? limit + 1);
    const resetMs = Number(row?.reset_ms ?? windowMs);

    cleanupCounter += 1;
    if (cleanupCounter % 50 === 0) {
      void sql`DELETE FROM rate_limits WHERE window_start < NOW() - INTERVAL '1 day'`.catch(
        () => undefined,
      );
    }

    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetMs: Math.max(0, resetMs),
    };
  } catch {
    return { allowed: false, remaining: 0, resetMs: windowMs, unavailable: true };
  }
}
