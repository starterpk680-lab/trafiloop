import { db } from '@/server/db';

export const dynamic = 'force-dynamic';

/** For uptime monitors. Reports no data, only whether the database answers. */
export async function GET(): Promise<Response> {
  let database: 'up' | 'down' = 'down';
  try {
    await db().$queryRaw`SELECT 1`;
    database = 'up';
  } catch {
    // Reported as down below; details stay in the server log only.
  }
  const ok = database === 'up';
  return Response.json(
    { status: ok ? 'ok' : 'degraded', checks: { database } },
    { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
