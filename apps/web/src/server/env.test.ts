import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { parseEnv } = await import('./env');

const valid = {
  DATABASE_URL: 'mysql://user:pass@127.0.0.1:3306/trafiloop',
  APP_BASE_DOMAIN: 'trafiloop.org',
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
});
