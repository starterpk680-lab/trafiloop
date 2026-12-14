import { defineConfig } from 'prisma/config';

// DATABASE_URL comes from the environment. Locally, copy .env.example to .env
// at the repo root; `node --env-file` style loading is done by the scripts.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node dist/seed.js',
  },
  datasource: {
    url: process.env['DATABASE_URL'] ?? 'postgresql://trafiloop:trafiloop@localhost:5432/trafiloop',
  },
});
