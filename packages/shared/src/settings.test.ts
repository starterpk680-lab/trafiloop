import { describe, expect, it } from 'vitest';
import { databaseUrlFromEnv, hostFromSiteUrl } from './settings.js';

describe('databaseUrlFromEnv', () => {
  it('prefers DATABASE_URL', () => {
    expect(databaseUrlFromEnv({ DATABASE_URL: 'mysql://a:b@h/d', MYSQL_HOST: 'x' })).toBe(
      'mysql://a:b@h/d',
    );
  });
  it('builds the address from MYSQL_* parts and encodes the password', () => {
    expect(
      databaseUrlFromEnv({
        MYSQL_HOST: 'localhost',
        MYSQL_USER: 'u123_app',
        MYSQL_PASSWORD: 'p@ss#w/rd',
        MYSQL_DATABASE: 'u123_db',
      }),
    ).toBe('mysql://u123_app:p%40ss%23w%2Frd@localhost/u123_db');
  });
  it('adds MYSQL_PORT when the host has no port', () => {
    expect(
      databaseUrlFromEnv({
        MYSQL_HOST: 'db.example',
        MYSQL_PORT: '3307',
        MYSQL_USER: 'u',
        MYSQL_DATABASE: 'd',
      }),
    ).toBe('mysql://u@db.example:3307/d');
  });
  it('gives nothing when parts are missing', () => {
    expect(databaseUrlFromEnv({ MYSQL_HOST: 'localhost', MYSQL_USER: 'u' })).toBeUndefined();
  });
});

describe('hostFromSiteUrl', () => {
  it('takes the host from a full address', () => {
    expect(hostFromSiteUrl('https://Trafiloop.org/')).toBe('trafiloop.org');
  });
  it('accepts a bare host', () => {
    expect(hostFromSiteUrl('trafiloop.org')).toBe('trafiloop.org');
  });
  it('gives nothing for empty values', () => {
    expect(hostFromSiteUrl(' ')).toBeUndefined();
  });
});
