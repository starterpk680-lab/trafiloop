import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const url = process.env['DATABASE_URL'];
let mailCode: string | null = null;
vi.mock('@/server/mail/transport', () => ({ checkMail: async () => mailCode }));

describe.skipIf(!url)('GET /api/health', () => {
  beforeEach(() => {
    process.env['APP_BASE_DOMAIN'] ??= 'trafiloop.test';
  });
  afterAll(async () => {
    const { db } = await import('@/server/db');
    await db().$disconnect();
  });

  it('reports the database and mail as up', async () => {
    mailCode = null;
    const { GET } = await import('./route');
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const body = await response.json();
    expect(body.status).toBe('ok');
    expect(body.checks).toMatchObject({ settings: 'ok', database: 'up', mail: { status: 'up' } });
    expect(typeof body.checks.mail.waiting).toBe('number');
  });

  it('says why email cannot be sent', async () => {
    mailCode = 'EAUTH';
    const { GET } = await import('./route');
    const response = await GET();
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.checks.mail.status).toBe('down');
    expect(body.checks.mail.reason).toContain('SMTP_USER');
  });
});
