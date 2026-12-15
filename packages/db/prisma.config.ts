import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'prisma/config';

// DATABASE_URL comes from the environment, or from the .env file at the
// repository root (where Hostinger writes the web app's variables, and where a
// local copy of .env.example goes). Variables already set in the process win.
const rootEnv = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node dist/seed.js',
  },
  datasource: {
    url: process.env['DATABASE_URL'] ?? 'mysql://trafiloop:trafiloop@127.0.0.1:3306/trafiloop',
  },
});
