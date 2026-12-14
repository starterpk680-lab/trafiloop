import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
  APP_BASE_DOMAIN: 'trafiloop.test',
};

describe('loadEnv', () => {
  it('fills defaults for optional values', () => {
    const env = loadEnv(valid);
    expect(env.API_PORT).toBe(4000);
    expect(env.NODE_ENV).toBe('development');
  });

  it('names every missing or malformed value', () => {
    expect(() => loadEnv({ REDIS_URL: 'http://wrong', APP_BASE_DOMAIN: 'Bad Domain' })).toThrow(
      /DATABASE_URL[\s\S]*REDIS_URL[\s\S]*APP_BASE_DOMAIN/,
    );
  });
});
