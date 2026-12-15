// Brings the database up to date: applies any new migrations, then adds
// missing reference data (the seed never changes what a Super Admin edited).
//
// It runs after every build and before the site starts, so a host whose
// build command is plain `pnpm run build` (as Hostinger's default is) still
// gets its tables. Both steps are safe to repeat. If the build cannot reach
// the database, the site applies the same migrations when it starts
// (apps/web/src/instrumentation.ts).
//
//   node scripts/db-deploy.mjs          fail if the database can't be updated
//   node scripts/db-deploy.mjs --soft   warn and carry on instead
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dbDir = `${root}packages/db`;
const soft = process.argv.includes('--soft');

const rootEnv = `${root}.env`;
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const env = process.env;
const hasDatabase =
  Boolean(env.DATABASE_URL?.trim()) ||
  Boolean(env.MYSQL_HOST?.trim() && env.MYSQL_USER?.trim() && env.MYSQL_DATABASE?.trim());

if (env.SKIP_DB_DEPLOY === '1') {
  console.log('[db-deploy] SKIP_DB_DEPLOY=1, leaving the database as it is.');
  process.exit(0);
}
if (!hasDatabase) {
  console.log('[db-deploy] No DATABASE_URL or MYSQL_* settings, so no database to update.');
  process.exit(0);
}

function run(label, command, args) {
  console.log(`[db-deploy] ${label}`);
  const result = spawnSync(command, args, { cwd: dbDir, stdio: 'inherit', env });
  if (result.status === 0) return true;
  const message = `[db-deploy] ${label} failed. Open /api/health on the site to see why.`;
  if (soft) {
    console.warn(message);
    return false;
  }
  console.error(message);
  process.exit(result.status ?? 1);
}

const prisma = `${dbDir}/node_modules/.bin/prisma`;
if (run('Applying database migrations', prisma, ['migrate', 'deploy'])) {
  if (existsSync(`${dbDir}/dist/seed.js`)) {
    run('Adding reference data', process.execPath, [`${dbDir}/dist/seed.js`]);
  } else {
    console.warn('[db-deploy] packages/db is not built yet, so the seed was skipped.');
  }
}
