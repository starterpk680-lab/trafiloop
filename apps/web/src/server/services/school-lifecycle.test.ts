import { scopeToTenant } from '@trafiloop/db';
import { afterAll, describe, expect, it } from 'vitest';
import { findSession } from '../auth/sessions';
import { DAY_MS } from '../format';
import { processOutbox } from '../mail/outbox';
import {
  APP_URL,
  createTestAdmin,
  FakeTransport,
  removeSchools,
  testDb,
  testDbUrl,
  verifiedSchool,
} from '../test-helpers';
import { createStudent } from './people';
import { approveRegistration } from './review';
import {
  requestPasswordReset,
  ResetError,
  resetPassword,
  sendWorkspaceLinks,
  signInToSchool,
} from './school-auth';
import { accessFor, currentSubscription, runSubscriptionJobs } from './subscription';

const PASSWORD = 'valid password 123';
const HOUR = 3_600_000;

describe.skipIf(!testDbUrl)('a school after approval', async () => {
  const db = await testDb();
  const admin = await createTestAdmin(db);
  const made: string[] = [];

  /** A school approved at `approvedAt`. */
  const approved = async (approvedAt = new Date()) => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    await approveRegistration(db, s.registrationId, s.version, {
      adminId: admin.id,
      appUrl: APP_URL,
      now: approvedAt,
    });
    return s;
  };
  const signIn = (slug: string, email: string, password = PASSWORD) =>
    signInToSchool(db, { slug, email, password, host: 'trafiloop.test' });
  const jobs = (tenantIds: string[], now: Date) =>
    runSubscriptionJobs(db, { appUrl: APP_URL, now, tenantIds });

  afterAll(async () => {
    await removeSchools(db, made);
    await db.user.delete({ where: { id: admin.id } });
    await db.$disconnect();
  });

  it('cannot be signed in to before approval (Test 3)', async () => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    const result = await signIn(s.slug, s.email);
    expect(result).toMatchObject({ ok: false, problem: 'not_open' });
    expect(await db.session.count({ where: { tenantId: s.tenantId } })).toBe(0);
  });

  it('opens to its owner once approved, with a session for that school only (Test 5)', async () => {
    const s = await approved();
    const result = await signIn(s.slug, s.email);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const session = await findSession(db, result.token, { tenantId: s.tenantId });
    expect(session?.userId).toBe(result.user.id);
    expect(await findSession(db, result.token, { tenantId: null })).toBeNull();
  });

  it('keeps schools apart by address, session and record id (Test 14)', async () => {
    const a = await approved();
    const b = await approved();

    // A's owner cannot sign in at B's address, and gets the same answer as a wrong password.
    expect(await signIn(b.slug, a.email)).toMatchObject({ ok: false, problem: 'invalid' });

    // A's session does not open B.
    const login = await signIn(a.slug, a.email);
    if (!login.ok) throw new Error('sign-in failed');
    expect(await findSession(db, login.token, { tenantId: b.tenantId })).toBeNull();

    // A record of B cannot be read or changed through A's scoped client, even by its id.
    const actorB = { userId: b.adminUserId, tenantId: b.tenantId, currency: 'PKR' };
    const studentB = await createStudent(
      scopeToTenant(db, b.tenantId),
      {
        admissionNumber: 'B-1',
        fullName: 'Student of B',
        admittedOn: '2026-04-01',
        fee: { amount: '5000', frequency: 'monthly' },
      },
      actorB,
    );
    const dataA = scopeToTenant(db, a.tenantId);
    expect(await dataA.student.findFirst({ where: { id: studentB.id } })).toBeNull();
    expect(await dataA.studentFee.count({ where: { studentId: studentB.id } })).toBe(0);
    const changed = await dataA.student.updateMany({
      where: { id: studentB.id },
      data: { fullName: 'Changed by A' },
    });
    expect(changed.count).toBe(0);
    await expect(dataA.student.update({ where: { id: studentB.id }, data: {} })).rejects.toThrow();
    const still = await db.student.findUniqueOrThrow({ where: { id: studentB.id } });
    expect(still.fullName).toBe('Student of B');
  });

  it('reminds three days and one day before the trial ends, once each (Tests 10, 17)', async () => {
    const start = new Date('2027-01-10T09:00:00Z');
    const s = await approved(start);
    const end = start.getTime() + 7 * DAY_MS;

    // Four days left: too early.
    expect((await jobs([s.tenantId], new Date(start.getTime() + 3 * DAY_MS))).reminders).toBe(0);

    // Just under three days left: the three-day reminder, once, however often the job runs.
    const threeDays = new Date(end - 3 * DAY_MS + HOUR);
    expect((await jobs([s.tenantId], threeDays)).reminders).toBe(1);
    await Promise.all([jobs([s.tenantId], threeDays), jobs([s.tenantId], threeDays)]);

    // Just under one day left: the one-day reminder.
    const oneDay = new Date(end - DAY_MS + HOUR);
    expect((await jobs([s.tenantId], oneDay)).reminders).toBe(1);
    expect((await jobs([s.tenantId], oneDay)).reminders).toBe(0);

    const reminders = await db.emailOutbox.findMany({
      where: { tenantId: s.tenantId, template: 'trial_reminder' },
      orderBy: { createdAt: 'asc' },
    });
    expect(reminders.map((r) => r.dedupeKey.split(':')[0])).toEqual([
      'trial-reminder-3d',
      'trial-reminder-1d',
    ]);
    expect((reminders[0]!.data as { daysLeft: number }).daysLeft).toBe(3);
    expect(
      await db.notification.count({ where: { tenantId: s.tenantId, type: 'trial.reminder' } }),
    ).toBe(2);

    // Sending fails once and is retried: each reminder still arrives exactly once.
    const transport = new FakeTransport();
    transport.failNext = 1;
    for (let i = 0; i < 4; i += 1) {
      await db.emailOutbox.updateMany({
        where: { tenantId: s.tenantId, status: 'pending' },
        data: { scheduledFor: new Date(0) },
      });
      await processOutbox(db, transport, { now: new Date(), tenantIds: [s.tenantId] });
    }
    const sent = transport.sent.filter(
      (m) => m.to === s.email && /free trial ends/.test(m.subject),
    );
    expect(sent).toHaveLength(2);
  });

  it('ends the trial after seven days, keeps the data and leaves only billing open (Tests 11, 12)', async () => {
    const start = new Date('2027-02-01T06:30:00Z');
    const s = await approved(start);
    const data = scopeToTenant(db, s.tenantId);
    await createStudent(
      data,
      {
        admissionNumber: 'A-1',
        fullName: 'Kept Student',
        admittedOn: '2027-02-01',
        fee: { amount: '4500', frequency: 'monthly' },
      },
      { userId: s.adminUserId, tenantId: s.tenantId, currency: 'PKR' },
    );

    const justBefore = new Date(start.getTime() + 7 * DAY_MS - 60_000);
    const justAfter = new Date(start.getTime() + 7 * DAY_MS + 60_000);
    expect((await jobs([s.tenantId], justBefore)).trialsEnded).toBe(0);
    expect(accessFor(await currentSubscription(db, s.tenantId), justBefore).level).toBe('full');

    // Even before the job runs, the clock alone closes full access.
    expect(accessFor(await currentSubscription(db, s.tenantId), justAfter)).toMatchObject({
      level: 'billing_only',
      phase: 'expired',
    });

    expect((await jobs([s.tenantId], justAfter)).trialsEnded).toBe(1);
    expect((await jobs([s.tenantId], justAfter)).trialsEnded).toBe(0);
    const sub = await currentSubscription(db, s.tenantId);
    expect(sub).toMatchObject({ status: 'expired', trialStatus: 'expired' });
    expect(
      await db.emailOutbox.count({ where: { tenantId: s.tenantId, template: 'trial_expired' } }),
    ).toBe(1);

    // The school, its people and its sign-in all remain; only billing is open.
    const tenant = await db.tenant.findUniqueOrThrow({ where: { id: s.tenantId } });
    expect(tenant.status).toBe('active');
    expect(await data.student.count()).toBe(1);
    expect(await data.studentFee.count()).toBe(1);
    expect((await signIn(s.slug, s.email)).ok).toBe(true);
    expect(accessFor(sub, justAfter).level).toBe('billing_only');
  });

  it('gives a grace period when it is switched on', async () => {
    await db.platformSetting.update({
      where: { key: 'trial.grace_enabled' },
      data: { value: true },
    });
    try {
      const start = new Date('2027-03-01T00:00:00Z');
      const s = await approved(start);
      const afterTrial = new Date(start.getTime() + 7 * DAY_MS + HOUR);
      await jobs([s.tenantId], afterTrial);
      const sub = await currentSubscription(db, s.tenantId);
      expect(sub?.status).toBe('grace');
      expect(sub?.graceEndAt?.getTime()).toBe(start.getTime() + 10 * DAY_MS);
      expect(accessFor(sub, afterTrial).level).toBe('full');

      const afterGrace = new Date(start.getTime() + 10 * DAY_MS + HOUR);
      expect((await jobs([s.tenantId], afterGrace)).gracesEnded).toBe(1);
      expect((await currentSubscription(db, s.tenantId))?.status).toBe('expired');
      expect(
        await db.emailOutbox.count({
          where: { tenantId: s.tenantId, template: { in: ['grace_started', 'trial_expired'] } },
        }),
      ).toBe(2);
    } finally {
      await db.platformSetting.update({
        where: { key: 'trial.grace_enabled' },
        data: { value: false },
      });
    }
  });

  it('resets a password once per link and signs out every session', async () => {
    const s = await approved();
    const login = await signIn(s.slug, s.email);
    if (!login.ok) throw new Error('sign-in failed');

    await requestPasswordReset(db, { email: s.email, slug: s.slug }, { appUrl: APP_URL });
    // Unknown emails get the same silent answer and no email.
    await requestPasswordReset(db, { email: 'nobody@example.org' }, { appUrl: APP_URL });
    expect(await db.emailOutbox.count({ where: { toEmail: 'nobody@example.org' } })).toBe(0);

    const email = await db.emailOutbox.findFirstOrThrow({
      where: { toEmail: s.email, template: 'password_reset' },
    });
    const link = new URL((email.data as { link: string }).link);
    expect(link.searchParams.get('school')).toBe(s.slug);
    const token = link.searchParams.get('token')!;

    await expect(resetPassword(db, token, 'short')).rejects.toThrow(ResetError);
    await resetPassword(db, token, 'brand new password 9');
    await expect(resetPassword(db, token, 'another password 9')).rejects.toMatchObject({
      problem: 'invalid_link',
    });

    expect(await findSession(db, login.token, { tenantId: s.tenantId })).toBeNull();
    expect((await signIn(s.slug, s.email)).ok).toBe(false);
    expect((await signIn(s.slug, s.email, 'brand new password 9')).ok).toBe(true);
  });

  it('emails the sign-in links of the schools someone belongs to', async () => {
    const s = await approved();
    await sendWorkspaceLinks(db, s.email, { appUrl: APP_URL });
    await sendWorkspaceLinks(db, s.email, { appUrl: APP_URL });
    const rows = await db.emailOutbox.findMany({
      where: { toEmail: s.email, template: 'workspace_links' },
    });
    expect(rows).toHaveLength(1);
    expect((rows[0]!.data as { links: string }).links).toContain(`${APP_URL}/${s.slug}/login`);
  });
});
