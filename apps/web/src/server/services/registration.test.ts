import { afterAll, describe, expect, it } from 'vitest';
import { processOutbox } from '../mail/outbox';
import {
  APP_URL,
  FakeTransport,
  latestVerifyToken,
  registrationInput,
  removeSchools,
  testDb,
  testDbUrl,
} from '../test-helpers';
import {
  registerSchool,
  RegistrationError,
  removeUnverifiedApplications,
  resendVerification,
  verifyEmail,
  VerifyError,
} from './registration';

describe.skipIf(!testDbUrl)('school registration', async () => {
  const db = await testDb();
  const made: string[] = [];
  const register = async (overrides = {}, now?: Date) => {
    const result = await registerSchool(db, registrationInput(overrides), { appUrl: APP_URL, now });
    made.push(result.tenantId);
    return result;
  };

  afterAll(async () => {
    await removeSchools(db, made);
    await db.$disconnect();
  });

  it('creates everything a school needs, inactive, in one go (Test 1)', async () => {
    const result = await register();
    const tenant = await db.tenant.findUniqueOrThrow({
      where: { id: result.tenantId },
      include: {
        profile: true,
        settings: true,
        reservations: true,
        roles: { include: { permissions: true } },
        memberships: true,
        registrations: true,
        subscriptions: true,
      },
    });
    expect(tenant.slug).toBe(result.slug);
    expect(tenant.status).toBe('pending_verification');
    expect(tenant.profile?.estimatedStudents).toBe(450);
    expect(tenant.settings?.timezone).toBe('Asia/Karachi');
    expect(tenant.reservations).toMatchObject([{ slug: result.slug, reservationStatus: 'held' }]);
    expect(tenant.roles.map((r) => r.key).sort()).toEqual([
      'accountant',
      'admin',
      'school_owner',
      'teacher',
    ]);
    expect(tenant.memberships).toMatchObject([{ status: 'invited' }]);
    expect(tenant.registrations).toMatchObject([
      { approvalStatus: 'pending_verification', emailVerified: false },
    ]);
    expect(tenant.subscriptions).toMatchObject([
      {
        status: 'pending_activation',
        trialStatus: 'pending_activation',
        trialStartAt: null,
        trialEndAt: null,
      },
    ]);
    const user = await db.user.findUniqueOrThrow({ where: { email: result.email } });
    expect(user.passwordHash.startsWith('scrypt$')).toBe(true);
    expect(user.emailVerifiedAt).toBeNull();
    expect(
      await db.emailOutbox.count({ where: { toEmail: result.email, template: 'verify_email' } }),
    ).toBe(1);
  });

  it('refuses an email that already has an account', async () => {
    const first = await register();
    await expect(register({ adminEmail: first.email })).rejects.toMatchObject({
      problem: 'email_taken',
    });
  });

  it('refuses an address another school holds (Test 8)', async () => {
    const first = await register();
    await expect(register({ slug: first.slug.toUpperCase() })).rejects.toBeInstanceOf(
      RegistrationError,
    );
    await expect(register({ slug: first.slug })).rejects.toMatchObject({ problem: 'slug_taken' });
  });

  it('moves a verified application to the Super Admin queue and tells the admins (Test 2)', async () => {
    const admin = await db.user.create({
      data: {
        name: 'Platform Admin',
        email: `admin-${Date.now()}@example.org`,
        passwordHash: 'x',
        isPlatformAdmin: true,
      },
    });
    try {
      const result = await register();
      const token = await latestVerifyToken(db, result.email);
      await verifyEmail(db, token, { appUrl: APP_URL });

      const registration = await db.schoolRegistration.findUniqueOrThrow({
        where: { id: result.registrationId },
      });
      expect(registration).toMatchObject({ approvalStatus: 'pending', emailVerified: true });
      const tenant = await db.tenant.findUniqueOrThrow({ where: { id: result.tenantId } });
      expect(tenant.status).toBe('pending_approval');
      const subscription = await db.subscription.findFirstOrThrow({
        where: { tenantId: tenant.id },
      });
      expect(subscription.trialStartAt).toBeNull();

      expect(
        await db.emailOutbox.count({
          where: { template: 'registration_received', toEmail: result.email },
        }),
      ).toBe(1);
      expect(
        await db.emailOutbox.count({
          where: {
            template: 'admin_new_application',
            toEmail: admin.email,
            dedupeKey: { contains: result.registrationId },
          },
        }),
      ).toBe(1);
      expect(
        await db.notification.count({
          where: {
            userId: admin.id,
            type: 'application.new',
            dedupeKey: { contains: result.registrationId },
          },
        }),
      ).toBe(1);

      await expect(verifyEmail(db, token, { appUrl: APP_URL })).rejects.toMatchObject({
        problem: 'used',
      });
    } finally {
      await db.emailOutbox.deleteMany({ where: { toEmail: admin.email } });
      await db.user.delete({ where: { id: admin.id } });
    }
  });

  it('refuses unknown and expired links', async () => {
    await expect(verifyEmail(db, 'nope', { appUrl: APP_URL })).rejects.toBeInstanceOf(VerifyError);
    const result = await register();
    const token = await latestVerifyToken(db, result.email);
    const later = new Date(Date.now() + 100 * 3_600_000);
    await expect(verifyEmail(db, token, { appUrl: APP_URL, now: later })).rejects.toMatchObject({
      problem: 'expired',
    });
    await resendVerification(db, result.email, { appUrl: APP_URL });
    const fresh = await latestVerifyToken(db, result.email);
    expect(fresh).not.toBe(token);
    await expect(verifyEmail(db, fresh, { appUrl: APP_URL })).resolves.toMatchObject({
      slug: result.slug,
    });
  });

  it('removes unverified applications after the deadline and frees the address', async () => {
    const old = new Date(Date.now() - 100 * 3_600_000);
    const result = await register({}, old);
    expect(await removeUnverifiedApplications(db)).toBeGreaterThanOrEqual(1);
    expect(await db.tenant.findUnique({ where: { id: result.tenantId } })).toBeNull();
    expect(await db.user.findUnique({ where: { email: result.email } })).toBeNull();
    const again = await register({ slug: result.slug });
    expect(again.slug).toBe(result.slug);
  });

  it('sends each queued email once, even when two runs overlap (Test 17)', async () => {
    const result = await register();
    const transport = new FakeTransport();
    const now = new Date(Date.now() + 1000);
    await Promise.all([
      processOutbox(db, transport, { now, limit: 500, tenantIds: [result.tenantId] }),
      processOutbox(db, transport, { now, limit: 500, tenantIds: [result.tenantId] }),
    ]);
    const toThem = transport.sent.filter((m) => m.to === result.email);
    expect(toThem).toHaveLength(1);
    expect(toThem[0]!.subject).toMatch(/Confirm your email/);
  });

  it('retries a failed send later instead of losing it', async () => {
    const result = await register();
    const transport = new FakeTransport();
    const row = await db.emailOutbox.findFirstOrThrow({ where: { toEmail: result.email } });
    // Run only this row by making it the single due one in a far-future window.
    await db.emailOutbox.update({ where: { id: row.id }, data: { scheduledFor: new Date(0) } });
    transport.failNext = 1;
    await processOutbox(db, transport, { limit: 1, tenantIds: [result.tenantId] });
    const failed = await db.emailOutbox.findUniqueOrThrow({ where: { id: row.id } });
    expect(failed).toMatchObject({ status: 'pending', attempts: 1 });
    expect(failed.lastError).toMatch(/SMTP unavailable/);
    expect(failed.scheduledFor.getTime()).toBeGreaterThan(Date.now());
  });
});
