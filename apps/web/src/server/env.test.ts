import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { EnvError, parseEnv } = await import('./env');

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
      parseEnv({ DATABASE_URL: 'postgresql://x@y/z', APP_BASE_DOMAIN: 'not a host!' }),
    ).toThrow(/DATABASE_URL[\s\S]*APP_BASE_DOMAIN/);
  });

  it('runs in production without a cron secret, so pages still open', () => {
    expect(parseEnv({ ...valid, NODE_ENV: 'production' }).CRON_SECRET).toBeUndefined();
  });

  it('accepts the MYSQL_* parts and NEXT_PUBLIC_SITE_URL that hosting panels use', () => {
    const parsed = parseEnv({
      MYSQL_HOST: 'localhost',
      MYSQL_USER: 'u1_app',
      MYSQL_PASSWORD: 'p@ss',
      MYSQL_DATABASE: 'u1_db',
      NEXT_PUBLIC_SITE_URL: 'https://trafiloop.org',
      APP_SECRET: 'x'.repeat(32),
    });
    expect(parsed.DATABASE_URL).toBe('mysql://u1_app:p%40ss@localhost/u1_db');
    expect(parsed.APP_BASE_DOMAIN).toBe('trafiloop.org');
  });

  it('accepts a domain written with https:// or capitals', () => {
    expect(parseEnv({ ...valid, APP_BASE_DOMAIN: 'https://Trafiloop.org/' }).APP_BASE_DOMAIN).toBe(
      'trafiloop.org',
    );
  });

  it('names the settings that are wrong, without their values', () => {
    try {
      parseEnv({ DATABASE_URL: 'secret-value', APP_BASE_DOMAIN: 'trafiloop.org' });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as InstanceType<typeof EnvError>).names.sort()).toEqual([
        'APP_SECRET',
        'DATABASE_URL',
      ]);
      expect(String(error)).not.toContain('secret-value');
    }
  });
});
