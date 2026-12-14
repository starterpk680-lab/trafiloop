import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('GET /api/slugs/availability', async () => {
  process.env['APP_BASE_DOMAIN'] ??= 'trafiloop.test';
  const { db } = await import('@/server/db');
  const { GET } = await import('./route');
  const taken = `avail-${randomUUID().slice(0, 8)}`;

  const ask = (query: string, ip = '203.0.113.1') =>
    GET(
      new Request(`http://localhost/api/slugs/availability?${query}`, {
        headers: { 'x-forwarded-for': ip },
      }),
    );

  afterAll(async () => {
    await db().tenant.deleteMany({ where: { slug: taken } });
    await db().$disconnect();
  });

  it('says a free slug is available', async () => {
    const response = await ask(`slug=${taken}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ slug: taken, available: true });
  });

  it('says a used slug is taken and suggests free ones', async () => {
    await db().tenant.create({
      data: {
        name: 'Avail',
        displayName: 'Avail',
        type: 'school',
        slug: taken,
        country: 'PK',
        timezone: 'Asia/Karachi',
        currency: 'PKR',
      },
    });
    const response = await ask(`slug=${taken}&name=${encodeURIComponent(taken)}&city=Lahore`);
    const body = await response.json();
    expect(body).toMatchObject({ available: false, reason: 'taken' });
    expect(body.suggestions.length).toBeGreaterThan(0);
    expect(body.suggestions).not.toContain(taken);
  });

  it('explains format problems', async () => {
    const body = await (await ask('slug=ab')).json();
    expect(body).toMatchObject({ available: false, reason: 'too_short' });
    expect(body.message).toMatch(/at least 3/);
  });

  it('rejects an empty question', async () => {
    expect((await ask('')).status).toBe(400);
  });

  it('limits how often one visitor can ask', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 31; i += 1) statuses.push((await ask('slug=ab', '198.51.100.7')).status);
    expect(statuses.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(statuses[30]).toBe(429);
  });
});
