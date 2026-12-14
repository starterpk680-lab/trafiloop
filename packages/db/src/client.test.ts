import { describe, expect, it } from 'vitest';
import { parseDatabaseUrl } from './client.js';

describe('parseDatabaseUrl', () => {
  it('reads every part of a MySQL connection string', () => {
    expect(
      parseDatabaseUrl('mysql://u740_app:p%40ss%2Fword@127.0.0.1:3306/u740_trafiloop'),
    ).toMatchObject({
      host: '127.0.0.1',
      port: 3306,
      user: 'u740_app',
      password: 'p@ss/word',
      database: 'u740_trafiloop',
      connectionLimit: 5,
    });
  });

  it('honours connection_limit and defaults the port', () => {
    expect(parseDatabaseUrl('mariadb://a:b@db.local/app?connection_limit=2')).toMatchObject({
      port: 3306,
      connectionLimit: 2,
    });
  });

  it('refuses other databases and missing names', () => {
    expect(() => parseDatabaseUrl('postgresql://a:b@localhost/app')).toThrow(/mysql/);
    expect(() => parseDatabaseUrl('mysql://a:b@localhost')).toThrow(/database/);
  });
});
