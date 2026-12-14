import { Inject, Module, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';
import { createPrismaClient, type PrismaClient } from '@trafiloop/db';
import { loadEnv, type WorkerEnv } from './env.js';
import { startHeartbeat } from './heartbeat.js';

export const WORKER_ENV = Symbol('WORKER_ENV');
export const REDIS = Symbol('REDIS');
export const PRISMA = Symbol('PRISMA');

/**
 * Background worker. Queue processors (emails, trial reminders and expiry,
 * payment webhooks, reservation cleanup) are added here from stage 3 on.
 */
@Module({
  providers: [
    { provide: WORKER_ENV, useFactory: (): WorkerEnv => loadEnv() },
    {
      provide: REDIS,
      inject: [WORKER_ENV],
      // BullMQ requires maxRetriesPerRequest: null on its connections.
      useFactory: (env: WorkerEnv) => new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }),
    },
    {
      provide: PRISMA,
      inject: [WORKER_ENV],
      useFactory: (env: WorkerEnv) => createPrismaClient({ url: env.DATABASE_URL }),
    },
  ],
  exports: [REDIS, PRISMA],
})
export class WorkerModule implements OnApplicationBootstrap, OnModuleDestroy {
  private stopHeartbeat?: () => void;

  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    @Inject(PRISMA) private readonly prisma: PrismaClient,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    // Fail fast if either service is unreachable, so Docker restarts us.
    await this.prisma.$queryRaw`SELECT 1`;
    await this.redis.ping();
    this.stopHeartbeat = startHeartbeat(this.redis);
  }

  async onModuleDestroy(): Promise<void> {
    this.stopHeartbeat?.();
    await this.redis.quit();
    await this.prisma.$disconnect();
  }
}
