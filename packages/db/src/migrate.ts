import { randomUUID } from 'node:crypto';
import { MIGRATIONS } from './generated/migrations.js';
import { parseDatabaseUrl } from './client.js';

export type SchemaResult =
  | { ok: true; applied: string[] }
  /** code is a driver code (ER_TABLEACCESS_DENIED_ERROR) or one of ours: OTHER_TABLES, FAILED_MIGRATION, LOCKED. */
  | { ok: false; code: string; migration?: string };

const LOCK = 'trafiloop_schema';

/**
 * Creates or updates the tables by applying the migrations that have not run,
 * the same way `prisma migrate deploy` does, and records them in Prisma's own
 * _prisma_migrations table. Safe to call on every start: a database lock keeps
 * two processes from doing it at once, and finished migrations are skipped.
 * It never drops or changes anything that a migration does not.
 */
export async function applyMigrations(databaseUrl: string): Promise<SchemaResult> {
  const config = parseDatabaseUrl(databaseUrl);
  const { createConnection } = await import('mariadb');
  let connection: Awaited<ReturnType<typeof createConnection>> | undefined;
  let migration: string | undefined;
  try {
    connection = await createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      connectTimeout: 10_000,
      multipleStatements: true,
    });
    const [lock] = (await connection.query('SELECT GET_LOCK(?, 60) AS got', [LOCK])) as {
      got: unknown;
    }[];
    if (Number(lock?.got) !== 1) return { ok: false, code: 'LOCKED' };

    const tables = (
      (await connection.query(
        'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()',
      )) as { name: string }[]
    ).map((row) => String(row.name));
    // Like Prisma, refuse to build on top of another app's tables.
    if (tables.length > 0 && !tables.includes('_prisma_migrations')) {
      return { ok: false, code: 'OTHER_TABLES' };
    }

    await connection.query(
      `CREATE TABLE IF NOT EXISTS _prisma_migrations (
        id VARCHAR(36) NOT NULL PRIMARY KEY,
        checksum VARCHAR(64) NOT NULL,
        finished_at DATETIME(3) NULL,
        migration_name VARCHAR(255) NOT NULL,
        logs TEXT NULL,
        rolled_back_at DATETIME(3) NULL,
        started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        applied_steps_count INTEGER UNSIGNED NOT NULL DEFAULT 0
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    const rows = (await connection.query(
      'SELECT migration_name AS name, finished_at AS finished, rolled_back_at AS rolledBack FROM _prisma_migrations',
    )) as { name: string; finished: Date | null; rolledBack: Date | null }[];
    const done = new Set(rows.filter((r) => r.finished).map((r) => r.name));
    // A migration that started and never finished needs a person to look.
    const stuck = rows.find((r) => !r.finished && !r.rolledBack);
    if (stuck) return { ok: false, code: 'FAILED_MIGRATION', migration: stuck.name };

    const applied: string[] = [];
    for (const step of MIGRATIONS) {
      if (done.has(step.name)) continue;
      migration = step.name;
      const id = randomUUID();
      await connection.query(
        'INSERT INTO _prisma_migrations (id, checksum, migration_name, started_at) VALUES (?, ?, ?, NOW(3))',
        [id, step.checksum, step.name],
      );
      try {
        await connection.query(step.sql);
      } catch (error) {
        const code = (error as { code?: unknown }).code;
        await connection
          .query('UPDATE _prisma_migrations SET logs = ? WHERE id = ?', [
            `Failed while applying: ${typeof code === 'string' ? code : 'error'}`,
            id,
          ])
          .catch(() => undefined);
        throw error;
      }
      await connection.query(
        'UPDATE _prisma_migrations SET finished_at = NOW(3), applied_steps_count = 1 WHERE id = ?',
        [id],
      );
      applied.push(step.name);
    }
    return { ok: true, applied };
  } catch (error) {
    const code = (error as { code?: unknown }).code;
    return { ok: false, code: typeof code === 'string' ? code : 'UNKNOWN', migration };
  } finally {
    await connection?.query('SELECT RELEASE_LOCK(?)', [LOCK]).catch(() => undefined);
    await connection?.end().catch(() => undefined);
  }
}
