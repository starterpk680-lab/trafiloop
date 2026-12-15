import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'prisma/config';

// DATABASE_URL comes from the environment, or from the .env file at the
// repository root (where Hostinger writes the web app's variables, and where a
// local copy of .env.example goes). Variables already set in the process win.
const rootEnv = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// Hosting panels often give the database as MYSQL_* parts instead of one
// DATABASE_URL. Same rule as databaseUrlFromEnv in @trafiloop/shared.
function databaseUrl(): string | undefined {
  const env = process.env;
  if (env['DATABASE_URL']?.trim()) return env['DATABASE_URL'].trim();
  const host = env['MYSQL_HOST']?.trim();
  const user = env['MYSQL_USER']?.trim();
  const database = env['MYSQL_DATABASE']?.trim();
  if (!host || !user || !database) return undefined;
  const password = env['MYSQL_PASSWORD'] ?? '';
  const port = env['MYSQL_PORT']?.trim();
  const hostPart = host.includes(':') || !port ? host : `${host}:${port}`;
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
    : encodeURIComponent(user);
  return `mysql://${auth}@${hostPart}/${encodeURIComponent(database)}`;
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node dist/seed.js',
  },
  datasource: {
    url: databaseUrl() ?? 'mysql://trafiloop:trafiloop@127.0.0.1:3306/trafiloop',
  },
});
