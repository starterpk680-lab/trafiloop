import { afterAll, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('GET /api/health', () => {
  afterAll(async () => {
    const { db } = await import('@/server/db');
    await db().$disconnect();
  });

  it('reports the database as up', async () => {
    process.env['APP_BASE_DOMAIN'] ??= 'trafiloop.test';
    const { GET } = await import('./route');
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({
      status: 'ok',
      checks: { settings: 'ok', database: 'up' },
    });
  });
});
