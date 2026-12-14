import type { PrismaClient } from '@trafiloop/db';
import { DAY_MS, formatDate } from '../format';
import { queueEmail } from '../mail/outbox';
import { audit, notify, type RequestContext } from '../messages';
import { getSetting } from '../settings';

export type ReviewProblem = 'not_found' | 'stale' | 'wrong_status' | 'not_ready';

export class ReviewError extends Error {
  constructor(readonly problem: ReviewProblem) {
    super(problem);
    this.name = 'ReviewError';
  }
}

export const REVIEW_MESSAGES: Record<ReviewProblem, string> = {
  not_found: 'This application no longer exists.',
  stale: 'Someone else changed this application a moment ago. Reload the page to see the latest.',
  wrong_status: 'This application is not waiting for a decision.',
  not_ready: 'The trial plan is missing. Run the database seed first.',
};

type ReviewOptions = RequestContext & {
  adminId: string;
  appUrl: string;
  now?: Date;
  supportEmail?: string;
};

/** Statuses an application can be decided from. */
const OPEN_FOR_DECISION = ['pending', 'info_requested'] as const;

async function load(db: PrismaClient, registrationId: string) {
  const registration = await db.schoolRegistration.findUnique({
    where: { id: registrationId },
    include: { tenant: true, adminUser: true },
  });
  if (!registration) throw new ReviewError('not_found');
  return registration;
}

/**
 * Approves an application: the school becomes active, the owner can sign in,
 * and the trial starts now. `expectedVersion` is the version the admin saw;
 * if someone changed the application since, nothing happens. Approving an
 * application that is already approved returns the existing trial instead of
 * starting a second one.
 */
export async function approveRegistration(
  db: PrismaClient,
  registrationId: string,
  expectedVersion: number,
  options: ReviewOptions,
): Promise<{ alreadyApproved: boolean; trialEndAt: Date | null; slug: string }> {
  const now = options.now ?? new Date();
  const current = await load(db, registrationId);
  if (current.approvalStatus === 'approved') {
    const sub = await db.subscription.findFirst({
      where: { tenantId: current.tenantId },
      orderBy: { createdAt: 'asc' },
    });
    return {
      alreadyApproved: true,
      trialEndAt: sub?.trialEndAt ?? null,
      slug: current.tenant.slug,
    };
  }

  return db.$transaction(async (tx) => {
    const claimed = await tx.schoolRegistration.updateMany({
      where: {
        id: registrationId,
        version: expectedVersion,
        approvalStatus: { in: [...OPEN_FOR_DECISION] },
      },
      data: {
        approvalStatus: 'approved',
        reviewedById: options.adminId,
        reviewedAt: now,
        rejectionReason: null,
        openTenantId: null,
        version: { increment: 1 },
      },
    });
    if (claimed.count === 0) {
      const fresh = await tx.schoolRegistration.findUnique({ where: { id: registrationId } });
      if (fresh?.approvalStatus === 'approved') {
        const sub = await tx.subscription.findFirst({
          where: { tenantId: current.tenantId },
          orderBy: { createdAt: 'asc' },
        });
        return {
          alreadyApproved: true,
          trialEndAt: sub?.trialEndAt ?? null,
          slug: current.tenant.slug,
        };
      }
      throw new ReviewError(fresh && fresh.version !== expectedVersion ? 'stale' : 'wrong_status');
    }

    const tenant = await tx.tenant.update({
      where: { id: current.tenantId },
      data: { status: 'active', activatedAt: now, suspendedAt: null },
    });
    await tx.schoolMembership.updateMany({
      where: { tenantId: tenant.id, userId: current.adminUserId },
      data: { status: 'active' },
    });
    await tx.slugReservation.updateMany({
      where: { tenantId: tenant.id, reservationStatus: 'held' },
      data: { reservationStatus: 'assigned', expiresAt: null },
    });

    // Start the trial. The conditional update means a second approval can never start another one.
    const subscription = await tx.subscription.findFirst({
      where: { tenantId: tenant.id, openTenantId: tenant.id },
      include: { plan: true },
    });
    if (!subscription) throw new ReviewError('not_ready');
    const trialDays =
      subscription.plan.trialDurationDays ?? (await getSetting(tx, 'trial.duration_days'));
    const trialEndAt = new Date(now.getTime() + trialDays * DAY_MS);
    const started = await tx.subscription.updateMany({
      where: { id: subscription.id, status: 'pending_activation' },
      data: {
        status: 'trialing',
        trialStatus: 'active',
        trialDays,
        trialStartAt: now,
        trialEndAt,
        currency: tenant.currency,
      },
    });
    if (started.count === 1) {
      await tx.subscriptionEvent.create({
        data: {
          tenantId: tenant.id,
          subscriptionId: subscription.id,
          eventType: 'trial.started',
          eventData: {
            trialDays,
            trialStartAt: now.toISOString(),
            trialEndAt: trialEndAt.toISOString(),
          },
          idempotencyKey: `trial-started:${subscription.id}`,
        },
      });
    }

    const loginUrl = `${options.appUrl}/${tenant.slug}/login`;
    await queueEmail(tx, {
      dedupeKey: `application-approved:${registrationId}`,
      template: 'application_approved',
      to: current.adminUser.email,
      tenantId: tenant.id,
      data: {
        name: current.adminUser.name,
        schoolName: tenant.displayName,
        trialDays,
        trialEndsAt: formatDate(trialEndAt, tenant.timezone),
        loginUrl,
      },
    });
    await notify(tx, {
      userId: current.adminUserId,
      tenantId: tenant.id,
      dedupeKey: `welcome:${tenant.id}`,
      type: 'workspace.approved',
      title: `Welcome to Trafiloop, ${tenant.displayName}`,
      body: `Your ${trialDays}-day free trial has started. It ends on ${formatDate(trialEndAt, tenant.timezone)}.`,
      link: `/${tenant.slug}/dashboard`,
    });
    await audit(
      tx,
      {
        actorUserId: options.adminId,
        tenantId: tenant.id,
        action: 'registration.approved',
        entityType: 'school_registration',
        entityId: registrationId,
        before: { approvalStatus: current.approvalStatus, tenantStatus: current.tenant.status },
        after: { approvalStatus: 'approved', tenantStatus: 'active', trialEndAt },
      },
      options,
    );
    return { alreadyApproved: false, trialEndAt, slug: tenant.slug };
  });
}

/** Rejects an application with a reason the applicant sees. */
export async function rejectRegistration(
  db: PrismaClient,
  registrationId: string,
  expectedVersion: number,
  reason: string,
  options: ReviewOptions,
): Promise<void> {
  const now = options.now ?? new Date();
  const text = reason.trim();
  if (text.length < 5) throw new Error('A reason is required.');
  const current = await load(db, registrationId);
  const holdDays = await getSetting(db, 'registration.rejected_hold_days');

  await db.$transaction(async (tx) => {
    const claimed = await tx.schoolRegistration.updateMany({
      where: {
        id: registrationId,
        version: expectedVersion,
        approvalStatus: { in: [...OPEN_FOR_DECISION] },
      },
      data: {
        approvalStatus: 'rejected',
        rejectionReason: text.slice(0, 2000),
        reviewedById: options.adminId,
        reviewedAt: now,
        openTenantId: null,
        version: { increment: 1 },
      },
    });
    if (claimed.count === 0) {
      const fresh = await tx.schoolRegistration.findUnique({ where: { id: registrationId } });
      throw new ReviewError(fresh && fresh.version !== expectedVersion ? 'stale' : 'wrong_status');
    }
    await tx.tenant.update({ where: { id: current.tenantId }, data: { status: 'rejected' } });
    await tx.subscription.updateMany({
      where: { tenantId: current.tenantId, status: 'pending_activation' },
      data: { status: 'cancelled', trialStatus: 'cancelled', cancelledAt: now, openTenantId: null },
    });
    // Keep the address for a while in case a corrected application follows, then free it.
    await tx.slugReservation.updateMany({
      where: { tenantId: current.tenantId, reservationStatus: 'held' },
      data: { expiresAt: new Date(now.getTime() + holdDays * DAY_MS) },
    });
    await queueEmail(tx, {
      dedupeKey: `application-rejected:${registrationId}:${expectedVersion}`,
      template: 'application_rejected',
      to: current.adminUser.email,
      tenantId: current.tenantId,
      data: {
        name: current.adminUser.name,
        schoolName: current.schoolName,
        reason: text,
        supportEmail: options.supportEmail ?? 'our support team',
      },
    });
    await audit(
      tx,
      {
        actorUserId: options.adminId,
        tenantId: current.tenantId,
        action: 'registration.rejected',
        entityType: 'school_registration',
        entityId: registrationId,
        before: { approvalStatus: current.approvalStatus },
        after: { approvalStatus: 'rejected', reason: text },
      },
      options,
    );
  });
}

/** Asks the applicant for more information; the application waits until an admin acts again. */
export async function requestMoreInformation(
  db: PrismaClient,
  registrationId: string,
  expectedVersion: number,
  message: string,
  options: ReviewOptions,
): Promise<void> {
  const text = message.trim();
  if (text.length < 5) throw new Error('A message is required.');
  const current = await load(db, registrationId);
  await db.$transaction(async (tx) => {
    const claimed = await tx.schoolRegistration.updateMany({
      where: {
        id: registrationId,
        version: expectedVersion,
        approvalStatus: { in: [...OPEN_FOR_DECISION] },
      },
      data: {
        approvalStatus: 'info_requested',
        infoRequestMessage: text.slice(0, 2000),
        version: { increment: 1 },
      },
    });
    if (claimed.count === 0) {
      const fresh = await tx.schoolRegistration.findUnique({ where: { id: registrationId } });
      throw new ReviewError(fresh && fresh.version !== expectedVersion ? 'stale' : 'wrong_status');
    }
    await tx.tenant.update({ where: { id: current.tenantId }, data: { status: 'info_requested' } });
    await queueEmail(tx, {
      dedupeKey: `info-requested:${registrationId}:${expectedVersion}`,
      template: 'info_requested',
      to: current.adminUser.email,
      tenantId: current.tenantId,
      data: {
        name: current.adminUser.name,
        schoolName: current.schoolName,
        message: text,
        supportEmail: options.supportEmail ?? 'our support team',
      },
    });
    await audit(
      tx,
      {
        actorUserId: options.adminId,
        tenantId: current.tenantId,
        action: 'registration.info_requested',
        entityType: 'school_registration',
        entityId: registrationId,
        after: { message: text },
      },
      options,
    );
  });
}

/** Puts an application that was waiting for information back in the queue. */
export async function reopenRegistration(
  db: PrismaClient,
  registrationId: string,
  expectedVersion: number,
  options: ReviewOptions,
): Promise<void> {
  const current = await load(db, registrationId);
  await db.$transaction(async (tx) => {
    const claimed = await tx.schoolRegistration.updateMany({
      where: { id: registrationId, version: expectedVersion, approvalStatus: 'info_requested' },
      data: {
        approvalStatus: 'pending',
        resubmissionCount: { increment: 1 },
        version: { increment: 1 },
      },
    });
    if (claimed.count === 0) throw new ReviewError('stale');
    await tx.tenant.update({
      where: { id: current.tenantId },
      data: { status: 'pending_approval' },
    });
    await audit(
      tx,
      {
        actorUserId: options.adminId,
        tenantId: current.tenantId,
        action: 'registration.reopened',
        entityType: 'school_registration',
        entityId: registrationId,
      },
      options,
    );
  });
}

/** An internal note on an application, visible only to Super Admins. */
export async function addReviewNote(
  db: PrismaClient,
  registrationId: string,
  body: string,
  options: ReviewOptions,
): Promise<void> {
  const text = body.trim();
  if (!text) return;
  const current = await load(db, registrationId);
  await db.registrationNote.create({
    data: { registrationId, authorId: options.adminId, body: text.slice(0, 5000) },
  });
  await audit(
    db,
    {
      actorUserId: options.adminId,
      tenantId: current.tenantId,
      action: 'registration.note_added',
      entityType: 'school_registration',
      entityId: registrationId,
    },
    options,
  );
}

/** Suspends or reactivates an approved school, for example after abuse. */
export async function setSchoolSuspended(
  db: PrismaClient,
  tenantId: string,
  suspended: boolean,
  reason: string,
  options: ReviewOptions,
): Promise<void> {
  const now = options.now ?? new Date();
  const tenant = await db.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new ReviewError('not_found');
  const from = suspended ? 'active' : 'suspended';
  const changed = await db.tenant.updateMany({
    where: { id: tenantId, status: from },
    data: suspended
      ? { status: 'suspended', suspendedAt: now }
      : { status: 'active', suspendedAt: null },
  });
  if (changed.count === 0) throw new ReviewError('wrong_status');
  if (suspended)
    await db.session.updateMany({ where: { tenantId, revokedAt: null }, data: { revokedAt: now } });
  await audit(
    db,
    {
      actorUserId: options.adminId,
      tenantId,
      action: suspended ? 'school.suspended' : 'school.reactivated',
      entityType: 'tenant',
      entityId: tenantId,
      metadata: { reason: reason.trim().slice(0, 2000) },
    },
    options,
  );
}
