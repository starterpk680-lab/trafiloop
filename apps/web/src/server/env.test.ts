import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { parseEnv } = await import('./env');

const valid = {
  DATABASE_URL: 'mysql://user:pass@127.0.0.1:3306/trafiloop',
  APP_BASE_DOMAIN: 'trafiloop.org',
  APP_SECRET: 'x'.repeat(32),
};

describe('parseEnv', () => {
  it('accepts a complete configuration', () => {
    expect(parseEnv(valid)).toMatchObject({ ...valid, NODE_ENV: 'development' });
  });

  it('lists every problem at once', () => {
    expect(() =>
      parseEnv({ DATABASE_URL: 'postgresql://x@y/z', APP_BASE_DOMAIN: 'Trafiloop.org' }),
    ).toThrow(/DATABASE_URL[\s\S]*APP_BASE_DOMAIN/);
  });

  it('requires the cron secret in production', () => {
    expect(() => parseEnv({ ...valid, NODE_ENV: 'production' })).toThrow(/CRON_SECRET/);
    expect(
      parseEnv({ ...valid, NODE_ENV: 'production', CRON_SECRET: 'c'.repeat(24) }),
    ).toMatchObject({ CRON_SECRET: 'c'.repeat(24) });
  });
});
