// No 'server-only' here: instrumentation.ts loads this outside React's server layer.
import { applyMigrations, seed, type SchemaResult } from '@trafiloop/db';
import { databaseUrlFromEnv } from '@trafiloop/shared';

type Outcome = SchemaResult | { ok: false; code: 'SEED_FAILED' | 'NO_SETTINGS' };

const state = globalThis as unknown as {
  trafiloopSchema?: { run: Promise<Outcome>; at: number };
};

/** How long to wait before trying again after a failure. */
const RETRY_MS = 60_000;

async function run(): Promise<Outcome> {
  const url = databaseUrlFromEnv(process.env);
  if (!url) return { ok: false, code: 'NO_SETTINGS' };
  const result = await applyMigrations(url);
  if (!result.ok) {
    console.error(
      `[db-setup] Could not create the tables: ${result.code}${result.migration ? ` in ${result.migration}` : ''}`,
    );
    return result;
  }
  if (result.applied.length > 0) {
    console.warn(
      `[db-setup] Applied ${result.applied.length} migration(s): ${result.applied.join(', ')}`,
    );
  }
  try {
    await seed(url);
  } catch (error) {
    console.error('[db-setup] Reference data could not be added', error);
    return { ok: false, code: 'SEED_FAILED' };
  }
  return result;
}

/**
 * Makes sure the tables exist and the reference data is in place, once per
 * server process. Hosts that build where the database can't be reached (so
 * the build's own migration step never ran) still get a working database.
 * After a failure it tries again at most once a minute.
 */
export function ensureSchema(): Promise<Outcome> {
  const current = state.trafiloopSchema;
  if (current) {
    const failedLongAgo = current.run.then((r) => !r.ok && Date.now() - current.at > RETRY_MS);
    return failedLongAgo.then((retry) => (retry ? start() : current.run));
  }
  return start();
}

function start(): Promise<Outcome> {
  const run$ = run().catch((): Outcome => ({ ok: false, code: 'UNKNOWN' }));
  state.trafiloopSchema = { run: run$, at: Date.now() };
  return run$;
}
