import { Redis } from 'ioredis';

export const HEARTBEAT_KEY = 'worker:heartbeat';
export const HEARTBEAT_INTERVAL_MS = 15_000;
/** The key expires if the worker stops writing it, which the health check notices. */
export const HEARTBEAT_TTL_SECONDS = 45;

/** Writes the current time to Redis on a fixed interval. Returns a stop function. */
export function startHeartbeat(redis: Redis, intervalMs = HEARTBEAT_INTERVAL_MS): () => void {
  const beat = () =>
    redis.set(HEARTBEAT_KEY, new Date().toISOString(), 'EX', HEARTBEAT_TTL_SECONDS).catch(() => {
      // A missed beat is reported by the health check; nothing else to do here.
    });
  void beat();
  const timer = setInterval(beat, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
