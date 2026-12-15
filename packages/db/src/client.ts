import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { databaseUrlFromEnv } from '@trafiloop/shared';
import type { PoolConfig } from 'mariadb';
import { PrismaClient } from './generated/prisma/client.js';

export interface CreatePrismaClientOptions {
  /** MySQL or MariaDB connection string. Defaults to DATABASE_URL. */
  url?: string;
  log?: ('query' | 'info' | 'warn' | 'error')[];
}

/** Small by default: shared hosting caps processes and database connections. */
const DEFAULT_CONNECTION_LIMIT = 5;

/**
 * Turns mysql://user:pass@host:3306/db?connection_limit=5 into driver options.
 * The password may contain URL-encoded characters such as %40 for @.
 */
export function parseDatabaseUrl(databaseUrl: string): PoolConfig {
  const url = new URL(databaseUrl);
  if (!['mysql:', 'mariadb:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL must start with mysql:// or mariadb://');
  }
  const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!database) {
    throw new Error('DATABASE_URL must name a database');
  }
  const limit = Number(url.searchParams.get('connection_limit') ?? DEFAULT_CONNECTION_LIMIT);
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    connectionLimit: Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_CONNECTION_LIMIT,
    // Prisma reads DATETIME(3) values as UTC.
    timezone: 'Z',
    // Every write here is guarded by a unique key, a conditional update or a
    // row lock, so read-committed is enough. It also avoids MariaDB 11.6+'s
    // "record has changed since last read" error when two requests overlap.
    initSql: 'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED',
  };
}

/** Creates a Prisma client on the MariaDB driver adapter (works for MySQL too). */
export function createPrismaClient(options: CreatePrismaClientOptions = {}): PrismaClient {
  const databaseUrl = options.url ?? databaseUrlFromEnv(process.env);
  if (!databaseUrl) {
    throw new Error('DATABASE_URL (or MYSQL_HOST, MYSQL_USER and MYSQL_DATABASE) is not set');
  }
  const adapter = new PrismaMariaDb(parseDatabaseUrl(databaseUrl));
  return new PrismaClient({ adapter, log: options.log ?? ['warn', 'error'] });
}

/**
 * Opens one plain connection to find out why the database cannot be used.
 * The pool hides the real cause, so the health check asks this instead.
 * Returns the driver's error code (such as ER_ACCESS_DENIED_ERROR), or null
 * when the connection works and the tables exist.
 */
export async function probeDatabase(databaseUrl: string): Promise<string | null> {
  let config: PoolConfig;
  try {
    config = parseDatabaseUrl(databaseUrl);
  } catch {
    return 'BAD_URL';
  }
  const { createConnection } = await import('mariadb');
  let connection: Awaited<ReturnType<typeof createConnection>> | undefined;
  try {
    connection = await createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      connectTimeout: 5_000,
    });
    await connection.query('SELECT 1 FROM tenants LIMIT 1');
    return null;
  } catch (error) {
    const code = (error as { code?: unknown }).code;
    if (code === 'ER_NO_SUCH_TABLE' && connection) {
      // Migrations refuse to run on a database that already holds another
      // app's tables. Say so, rather than only "tables are missing".
      const rows: unknown = await connection
        .query(
          'SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE()',
        )
        .catch(() => null);
      const n = Array.isArray(rows) ? Number((rows[0] as { n?: unknown } | undefined)?.n ?? 0) : 0;
      if (n > 0) return 'OTHER_TABLES';
    }
    return typeof code === 'string' ? code : 'UNKNOWN';
  } finally {
    await connection?.end().catch(() => undefined);
  }
}
