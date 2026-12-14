import { Redis } from 'ioredis';
import { HEARTBEAT_KEY } from './heartbeat.js';

/** Exit 0 if the worker wrote its heartbeat recently, 1 otherwise. Used by Docker. */
async function main(): Promise<void> {
  const url = process.env['REDIS_URL'];
  if (!url) process.exit(1);
  const redis = new Redis(url, { maxRetriesPerRequest: 1, connectTimeout: 3000 });
  try {
    const beat = await redis.get(HEARTBEAT_KEY);
    process.exit(beat ? 0 : 1);
  } catch {
    process.exit(1);
  } finally {
    redis.disconnect();
  }
}

void main();
