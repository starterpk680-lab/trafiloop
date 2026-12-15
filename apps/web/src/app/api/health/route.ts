import { probeDatabase } from '@trafiloop/db';
import { db } from '@/server/db';
import { env, envProblems } from '@/server/env';
import { checkMail } from '@/server/mail/transport';
import { ensureSchema } from '@/server/schema';

export const dynamic = 'force-dynamic';

/** Short, safe reasons for a database failure. Never the message itself, which can hold a host or user. */
const DB_REASONS: Record<string, string> = {
  ER_ACCESS_DENIED_ERROR: 'access denied: check the user and password in DATABASE_URL',
  ER_DBACCESS_DENIED_ERROR: 'this user may not open the database named in DATABASE_URL',
  ER_BAD_DB_ERROR: 'the database named in DATABASE_URL does not exist',
  ER_NO_SUCH_TABLE: 'tables are missing and could not be created',
  ER_TABLEACCESS_DENIED_ERROR:
    'the database user may not create tables: in hPanel, under Databases, give this user all privileges on the database',
  ER_SPECIFIC_ACCESS_DENIED_ERROR:
    'the database user may not create tables: in hPanel, under Databases, give this user all privileges on the database',
  FAILED_MIGRATION:
    'an earlier attempt to create the tables stopped halfway: the site cannot finish it by itself',
  LOCKED:
    'another copy of the site is creating the tables right now: open this page again in a minute',
  SEED_FAILED: 'the tables exist, but the starting data could not be added',
  OTHER_TABLES:
    'the database still holds tables from another app, so the migrations cannot run: export and delete those tables in phpMyAdmin, then redeploy',
  ECONNREFUSED: 'nothing answers at the host and port in DATABASE_URL',
  ENOTFOUND: 'the host in DATABASE_URL was not found',
  ETIMEDOUT: 'the database did not answer in time',
  ER_CONNECTION_TIMEOUT: 'the database did not answer in time',
  ER_GET_CONNECTION_TIMEOUT: 'the database did not answer in time',
  BAD_URL: 'DATABASE_URL is not a valid mysql:// address',
};

/** Short, safe reasons for an email failure. */
const MAIL_REASONS: Record<string, string> = {
  NOT_SET_UP:
    'not set up: add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASSWORD, so emails wait unsent',
  EAUTH:
    'the mail server refused the sign-in: SMTP_USER must be the full mailbox address and SMTP_PASSWORD its password',
  ECONNECTION: 'cannot reach SMTP_HOST on SMTP_PORT: for Hostinger use smtp.hostinger.com and 465',
  ETIMEDOUT: 'the mail server did not answer: for Hostinger use smtp.hostinger.com and 465',
  ESOCKET: 'the secure connection to the mail server failed: for Hostinger use port 465',
  EDNS: 'the host in SMTP_HOST was not found: for Hostinger use smtp.hostinger.com',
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
      let code = await probeDatabase(env().DATABASE_URL);
      if (code === 'ER_NO_SUCH_TABLE' || code === 'OTHER_TABLES') {
        // The tables are made when the site starts; try again here, so this
        // page both fixes a missing setup and says why it could not.
        const setup = await ensureSchema();
        code = setup.ok ? await probeDatabase(env().DATABASE_URL) : setup.code;
        if (!code) database = 'up';
      }
      reason =
        database === 'up'
          ? undefined
          : code
            ? (DB_REASONS[code] ?? `the database refused the connection (${code})`)
            : 'the database answers now; the failure was brief';
    }
  }
  let mail: Record<string, unknown> = { status: 'not checked until the settings are fixed' };
  if (missing.length === 0) {
    const code = await checkMail();
    mail = code
      ? { status: 'down', reason: MAIL_REASONS[code] ?? `the mail server refused (${code})` }
      : { status: 'up' };
    if (database === 'up') {
      // How many emails wait, and how many gave up after every retry.
      const [waiting, failed] = await Promise.all([
        db().emailOutbox.count({ where: { status: { in: ['pending', 'sending'] } } }),
        db().emailOutbox.count({ where: { status: 'failed' } }),
      ]).catch(() => [undefined, undefined]);
      if (waiting !== undefined) mail = { ...mail, waiting, failed };
    }
  }
  const ok = database === 'up' && missing.length === 0 && mail.status === 'up';
  return Response.json(
    {
      status: ok ? 'ok' : 'degraded',
      checks: {
        settings: missing.length === 0 ? 'ok' : { missingOrInvalid: missing },
        database,
        ...(reason ? { reason } : {}),
        mail,
      },
    },
    { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
