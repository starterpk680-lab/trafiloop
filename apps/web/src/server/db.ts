import 'server-only';
import { createPrismaClient, type PrismaClient } from '@trafiloop/db';
import { env } from './env';

// One client per server process. Next's dev server reloads modules, so the
// client is kept on globalThis to avoid opening a new pool on every reload.
const globalForPrisma = globalThis as unknown as { trafiloopPrisma?: PrismaClient };

export function db(): PrismaClient {
  globalForPrisma.trafiloopPrisma ??= createPrismaClient({ url: env().DATABASE_URL });
  return globalForPrisma.trafiloopPrisma;
}
