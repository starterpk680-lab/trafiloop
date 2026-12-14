import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

export interface CreatePrismaClientOptions {
  /** PostgreSQL connection string. Defaults to DATABASE_URL. */
  url?: string;
  log?: ('query' | 'info' | 'warn' | 'error')[];
}

/** Creates a Prisma client on the pg driver adapter (Prisma 7 needs an adapter). */
export function createPrismaClient(options: CreatePrismaClientOptions = {}): PrismaClient {
  const connectionString = options.url ?? process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter, log: options.log ?? ['warn', 'error'] });
}
