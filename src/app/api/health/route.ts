import { NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/lib/db';

/**
 * Health check endpoint for monitoring and deployment verification.
 * Returns minimal information — never exposes internal details.
 */
export async function GET() {
  const dbHealth = await checkDatabaseHealth();

  if (!dbHealth.healthy) {
    return NextResponse.json(
      { status: 'degraded', database: 'unhealthy' },
      { status: 503 },
    );
  }

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
