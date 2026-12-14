import { Redis } from 'ioredis';
import { afterAll, describe, expect, it } from 'vitest';
import { HEARTBEAT_KEY, HEARTBEAT_TTL_SECONDS, startHeartbeat } from '../src/heartbeat.js';

const url = process.env['REDIS_URL'];

describe.skipIf(!url)('worker heartbeat', () => {
  const redis = new Redis(url!, { lazyConnect: true });

  afterAll(async () => {
    await redis.del(HEARTBEAT_KEY);
    await redis.quit();
  });

  it('writes a recent timestamp that expires on its own', async () => {
    await redis.connect();
    await redis.del(HEARTBEAT_KEY);
    const stop = startHeartbeat(redis, 60_000);
    await new Promise((resolve) => setTimeout(resolve, 100));
    stop();

    const value = await redis.get(HEARTBEAT_KEY);
    expect(value).not.toBeNull();
    expect(Date.now() - Date.parse(value!)).toBeLessThan(5_000);
    const ttl = await redis.ttl(HEARTBEAT_KEY);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(HEARTBEAT_TTL_SECONDS);
  });
});
