import { afterAll, describe, expect, it } from 'vitest';
import { createFirstAdmin, SetupError } from '../services/admin-auth';
import { createTestAdmin, testDb, testDbUrl } from '../test-helpers';
import { checkPassword, MAX_FAILED_LOGINS } from './login';
import { createSession, findSession, revokeSession } from './sessions';

describe.skipIf(!testDbUrl)('signing in', async () => {
  const db = await testDb();
  const users: string[] = [];
  const admin = async () => {
    const u = await createTestAdmin(db);
    users.push(u.id);
    return u;
  };
  afterAll(async () => {
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.$disconnect();
  });

  it('accepts the right password and records every attempt', async () => {
    const u = await admin();
    expect(
      (await checkPassword(db, { email: u.email, password: 'wrong one 1', host: 't' })).ok,
    ).toBe(false);
    const ok = await checkPassword(db, {
      email: u.email.toUpperCase(),
      password: 'admin password 123',
      host: 't',
    });
    expect(ok.ok).toBe(true);
    expect(await db.loginAttempt.count({ where: { email: u.email } })).toBe(2);
    expect((await db.user.findUniqueOrThrow({ where: { id: u.id } })).failedLoginCount).toBe(0);
  });

  it('gives the same answer for an unknown email as for a wrong password', async () => {
    const r = await checkPassword(db, {
      email: 'nobody-here@example.org',
      password: 'whatever 123',
      host: 't',
    });
    expect(r).toEqual({ ok: false, problem: 'invalid' });
  });

  it('locks the account after repeated failures, even for the right password', async () => {
    const u = await admin();
    let last;
    for (let i = 0; i < MAX_FAILED_LOGINS; i++)
      last = await checkPassword(db, { email: u.email, password: `bad ${i}0000000`, host: 't' });
    expect(last).toMatchObject({ ok: false, problem: 'locked' });
    expect(
      await checkPassword(db, { email: u.email, password: 'admin password 123', host: 't' }),
    ).toMatchObject({ problem: 'locked' });
    const later = new Date(Date.now() + 16 * 60_000);
    expect(
      (
        await checkPassword(
          db,
          { email: u.email, password: 'admin password 123', host: 't' },
          { now: later },
        )
      ).ok,
    ).toBe(true);
  });

  it('keeps sessions to the place they were made for', async () => {
    const u = await admin();
    const { token } = await createSession(db, {
      userId: u.id,
      tenantId: null,
      host: 't',
      lifetimeMs: 60_000,
    });
    expect(await findSession(db, token, { tenantId: null })).not.toBeNull();
    expect(
      await findSession(db, token, { tenantId: '00000000-0000-0000-0000-000000000000' }),
    ).toBeNull();
    expect(
      await findSession(db, token, { tenantId: null }, new Date(Date.now() + 120_000)),
    ).toBeNull();
    await revokeSession(db, token);
    expect(await findSession(db, token, { tenantId: null })).toBeNull();
  });

  it('lets the first Super Admin be created only once', async () => {
    const count = await db.user.count({ where: { isPlatformAdmin: true } });
    expect(count).toBeGreaterThan(0);
    await expect(
      createFirstAdmin(db, {
        name: 'X',
        email: 'x-first@example.org',
        password: 'long password 1',
      }),
    ).rejects.toBeInstanceOf(SetupError);
  });
});
