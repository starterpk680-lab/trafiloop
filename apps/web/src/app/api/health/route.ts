import { probeDatabase } from '@trafiloop/db';
import { db } from '@/server/db';
import { env, envProblems } from '@/server/env';

export const dynamic = 'force-dynamic';

/** Short, safe reasons for a database failure. Never the message itself, which can hold a host or user. */
const DB_REASONS: Record<string, string> = {
  ER_ACCESS_DENIED_ERROR: 'access denied: check the user and password in DATABASE_URL',
  ER_DBACCESS_DENIED_ERROR: 'this user may not open the database named in DATABASE_URL',
  ER_BAD_DB_ERROR: 'the database named in DATABASE_URL does not exist',
  ER_NO_SUCH_TABLE:
    'tables are missing: the database migrations have not run yet. Redeploy; the build log shows [db-deploy] lines',
  OTHER_TABLES:
    'the database still holds tables from another app, so the migrations cannot run: export and delete those tables in phpMyAdmin, then redeploy',
  ECONNREFUSED: 'nothing answers at the host and port in DATABASE_URL',
  ENOTFOUND: 'the host in DATABASE_URL was not found',
  ETIMEDOUT: 'the database did not answer in time',
  ER_CONNECTION_TIMEOUT: 'the database did not answer in time',
  ER_GET_CONNECTION_TIMEOUT: 'the database did not answer in time',
  BAD_URL: 'DATABASE_URL is not a valid mysql:// address',
};

/**
 * For uptime monitors and for checking a new deploy. Reports which settings
 * are missing by name and why the database fails, never any values.
 */
export async function GET(): Promise<Response> {
  const missing = envProblems();
  let database: 'up' | 'down' = 'down';
  let reason: string | undefined;
  if (missing.length > 0) {
    reason = 'not checked until the settings are fixed';
  } else {
    try {
      await db().$queryRaw`SELECT 1 FROM tenants LIMIT 1`;
      database = 'up';
    } catch (error) {
      console.error('Health check: database failed', error);
      const code = await probeDatabase(env().DATABASE_URL);
      reason = code
        ? (DB_REASONS[code] ?? `the database refused the connection (${code})`)
        : 'the database answers now; the failure was brief';
    }
  }
  const ok = database === 'up' && missing.length === 0;
  return Response.json(
    {
      status: ok ? 'ok' : 'degraded',
      checks: {
        settings: missing.length === 0 ? 'ok' : { missingOrInvalid: missing },
        database,
        ...(reason ? { reason } : {}),
      },
    },
    { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
