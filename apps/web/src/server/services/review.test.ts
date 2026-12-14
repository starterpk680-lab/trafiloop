import { afterAll, describe, expect, it } from 'vitest';
import { findSchoolBySlug } from '../schools';
import {
  APP_URL,
  createTestAdmin,
  removeSchools,
  testDb,
  testDbUrl,
  verifiedSchool,
} from '../test-helpers';
import {
  addReviewNote,
  approveRegistration,
  rejectRegistration,
  reopenRegistration,
  requestMoreInformation,
  ReviewError,
} from './review';

describe.skipIf(!testDbUrl)('reviewing applications', async () => {
  const db = await testDb();
  const admin = await createTestAdmin(db);
  const made: string[] = [];
  const options = { adminId: admin.id, appUrl: APP_URL };
  const school = async () => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    return s;
  };

  afterAll(async () => {
    await removeSchools(db, made);
    await db.user.delete({ where: { id: admin.id } });
    await db.$disconnect();
  });

  it('approval opens the workspace and starts the trial at that moment (Tests 4, 5, 6, 7)', async () => {
    const s = await school();
    expect((await findSchoolBySlug(s.slug, db))?.access).toBe('pending');

    const approvedAt = new Date();
    const result = await approveRegistration(db, s.registrationId, s.version, {
      ...options,
      now: approvedAt,
    });
    expect(result.alreadyApproved).toBe(false);

    const tenant = await db.tenant.findUniqueOrThrow({ where: { id: s.tenantId } });
    expect(tenant.status).toBe('active');
    expect((await findSchoolBySlug(s.slug, db))?.access).toBe('open');

    const sub = await db.subscription.findFirstOrThrow({ where: { tenantId: s.tenantId } });
    expect(sub.status).toBe('trialing');
    expect(sub.trialStatus).toBe('active');
    expect(sub.trialStartAt?.getTime()).toBe(approvedAt.getTime());
    expect(sub.trialEndAt!.getTime() - approvedAt.getTime()).toBe(sub.trialDays! * 86_400_000);
    expect(sub.trialDays).toBe(7);

    const membership = await db.schoolMembership.findFirstOrThrow({
      where: { tenantId: s.tenantId },
    });
    expect(membership.status).toBe('active');
    const reservation = await db.slugReservation.findFirstOrThrow({
      where: { tenantId: s.tenantId },
    });
    expect(reservation.reservationStatus).toBe('assigned');

    const email = await db.emailOutbox.findFirstOrThrow({
      where: { toEmail: s.email, template: 'application_approved' },
    });
    expect((email.data as { loginUrl: string }).loginUrl).toBe(`${APP_URL}/${s.slug}/login`);

    const log = await db.auditLog.findFirst({
      where: { entityId: s.registrationId, action: 'registration.approved' },
    });
    expect(log?.actorUserId).toBe(admin.id);
  });

  it('never starts a second trial, even when two admins approve at once (Test 16)', async () => {
    const s = await school();
    const results = await Promise.all([
      approveRegistration(db, s.registrationId, s.version, options),
      approveRegistration(db, s.registrationId, s.version, options),
      approveRegistration(db, s.registrationId, s.version, options),
    ]);
    expect(results.filter((r) => !r.alreadyApproved)).toHaveLength(1);
    expect(
      await db.subscriptionEvent.count({
        where: { tenantId: s.tenantId, eventType: 'trial.started' },
      }),
    ).toBe(1);
    expect(
      await db.emailOutbox.count({ where: { toEmail: s.email, template: 'application_approved' } }),
    ).toBe(1);
    const again = await approveRegistration(db, s.registrationId, s.version, options);
    expect(again.alreadyApproved).toBe(true);
    expect(
      await db.subscription.count({ where: { tenantId: s.tenantId, status: 'trialing' } }),
    ).toBe(1);
  });

  it('refuses a decision made on an out-of-date view', async () => {
    const s = await school();
    await addReviewNote(db, s.registrationId, 'Called the school; details match.', options);
    await requestMoreInformation(
      db,
      s.registrationId,
      s.version,
      'Please send your license number.',
      options,
    );
    await expect(
      approveRegistration(db, s.registrationId, s.version, options),
    ).rejects.toMatchObject({
      problem: 'stale',
    });
    const reg = await db.schoolRegistration.findUniqueOrThrow({ where: { id: s.registrationId } });
    expect(reg.approvalStatus).toBe('info_requested');
    await reopenRegistration(db, s.registrationId, reg.version, options);
    const back = await db.schoolRegistration.findUniqueOrThrow({ where: { id: s.registrationId } });
    expect(back.approvalStatus).toBe('pending');
    expect(await db.registrationNote.count({ where: { registrationId: s.registrationId } })).toBe(
      1,
    );
  });

  it('a rejected school gets no access and no trial (Test 9)', async () => {
    const s = await school();
    await expect(
      rejectRegistration(db, s.registrationId, s.version, '', options),
    ).rejects.toThrow();
    await rejectRegistration(
      db,
      s.registrationId,
      s.version,
      'The license number could not be confirmed.',
      options,
    );
    expect((await findSchoolBySlug(s.slug, db))?.access).toBe('rejected');
    const sub = await db.subscription.findFirstOrThrow({ where: { tenantId: s.tenantId } });
    expect(sub.status).toBe('cancelled');
    expect(sub.trialStartAt).toBeNull();
    const email = await db.emailOutbox.findFirstOrThrow({
      where: { toEmail: s.email, template: 'application_rejected' },
    });
    expect((email.data as { reason: string }).reason).toContain('license number');
    const reg = await db.schoolRegistration.findUniqueOrThrow({ where: { id: s.registrationId } });
    await expect(
      approveRegistration(db, s.registrationId, reg.version, options),
    ).rejects.toBeInstanceOf(ReviewError);
  });
});
