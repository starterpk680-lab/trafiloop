import { Prisma, reserveSlug, SlugUnavailableError, type PrismaClient } from '@trafiloop/db';
import {
  DEFAULT_ROLE_TEMPLATES,
  OWNER_ROLE_KEY,
  PRIVACY_VERSION,
  TERMS_VERSION,
  TRIAL_PLAN_CODE,
  type Registration,
} from '@trafiloop/shared';
import { hashPassword, randomToken, sha256 } from '../crypto';
import { queueEmail } from '../mail/outbox';
import { audit, notify, type RequestContext } from '../messages';
import { getSetting } from '../settings';

export type RegistrationProblem = 'email_taken' | 'slug_taken' | 'slug_reserved' | 'not_ready';

export class RegistrationError extends Error {
  constructor(readonly problem: RegistrationProblem) {
    super(problem);
    this.name = 'RegistrationError';
  }
}

export interface RegistrationResult {
  tenantId: string;
  registrationId: string;
  adminUserId: string;
  slug: string;
  email: string;
}

const HOUR = 3_600_000;

/**
 * Registers a school in one transaction: the school, its profile and
 * settings, its address hold, the administrator's account, the default
 * roles, the owner membership, the application and a trial waiting to start.
 * Nothing is active until the email is verified and a Super Admin approves.
 */
export async function registerSchool(
  db: PrismaClient,
  input: Registration,
  options: RequestContext & { appUrl: string; now?: Date },
): Promise<RegistrationResult> {
  const now = options.now ?? new Date();
  const passwordHash = await hashPassword(input.password);
  const verificationHours = await getSetting(db, 'registration.verification_hours');
  const token = randomToken();

  try {
    return await db.$transaction(async (tx) => {
      if (await tx.user.findUnique({ where: { email: input.adminEmail }, select: { id: true } })) {
        throw new RegistrationError('email_taken');
      }
      const [plan, permissions] = await Promise.all([
        tx.subscriptionPlan.findUnique({ where: { code: TRIAL_PLAN_CODE }, select: { id: true } }),
        tx.permission.findMany({ select: { id: true, key: true } }),
      ]);
      if (!plan || permissions.length === 0) throw new RegistrationError('not_ready');

      const hold = await reserveSlug(tx, input.slug, {
        expiresAt: new Date(now.getTime() + verificationHours * HOUR),
        now,
      });

      const tenant = await tx.tenant.create({
        data: {
          name: input.schoolName,
          displayName: input.displayName,
          type: input.type,
          slug: input.slug,
          country: input.country,
          timezone: input.timezone,
          currency: input.currency,
          language: input.language,
          status: 'pending_verification',
          profile: {
            create: {
              legalName: input.schoolName,
              registrationNumber: input.registrationNumber ?? null,
              addressLine: input.addressLine,
              city: input.city,
              stateProvince: input.stateProvince,
              postalCode: input.postalCode ?? null,
              phone: input.schoolPhone,
              email: input.schoolEmail,
              website: input.website ?? null,
              estimatedStudents: input.studentCount,
              campusCount: input.campusCount,
            },
          },
          settings: {
            create: {
              language: input.language,
              currency: input.currency,
              timezone: input.timezone,
            },
          },
        },
      });
      await tx.slugReservation.update({ where: { id: hold.id }, data: { tenantId: tenant.id } });

      const user = await tx.user.create({
        data: {
          name: input.adminName,
          email: input.adminEmail,
          mobile: input.adminMobile,
          passwordHash,
          passwordChangedAt: now,
        },
      });

      const permissionId = new Map(permissions.map((p) => [p.key, p.id]));
      let ownerRoleId = '';
      for (const template of DEFAULT_ROLE_TEMPLATES) {
        const role = await tx.role.create({
          data: {
            tenantId: tenant.id,
            key: template.key,
            name: template.name,
            isSystem: true,
            permissions: {
              create: template.permissions.flatMap((key) => {
                const id = permissionId.get(key);
                return id ? [{ permissionId: id }] : [];
              }),
            },
          },
        });
        if (template.key === OWNER_ROLE_KEY) ownerRoleId = role.id;
      }
      await tx.schoolMembership.create({
        data: { tenantId: tenant.id, userId: user.id, roleId: ownerRoleId, status: 'invited' },
      });

      const registration = await tx.schoolRegistration.create({
        data: {
          tenantId: tenant.id,
          adminUserId: user.id,
          schoolName: input.schoolName,
          administratorName: input.adminName,
          administratorEmail: input.adminEmail,
          designation: input.designation,
          phone: input.adminMobile,
          country: input.country,
          city: input.city,
          requestedSlug: input.slug,
          studentCount: input.studentCount,
          approvalStatus: 'pending_verification',
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
          termsAcceptedAt: now,
          submittedIp: options.ip?.slice(0, 45) ?? null,
          submittedUserAgent: options.userAgent?.slice(0, 500) ?? null,
          openTenantId: tenant.id,
          createdAt: now,
        },
      });

      await tx.subscription.create({
        data: {
          tenantId: tenant.id,
          planId: plan.id,
          status: 'pending_activation',
          trialStatus: 'pending_activation',
          openTenantId: tenant.id,
        },
      });

      await tx.verificationToken.create({
        data: {
          userId: user.id,
          purpose: 'email_verification',
          tokenHash: sha256(token),
          expiresAt: new Date(now.getTime() + verificationHours * HOUR),
        },
      });
      await queueEmail(tx, {
        dedupeKey: `verify-email:${sha256(token).slice(0, 32)}`,
        template: 'verify_email',
        to: user.email,
        tenantId: tenant.id,
        data: {
          name: user.name,
          schoolName: input.displayName,
          hours: verificationHours,
          link: `${options.appUrl}/verify-email?token=${token}`,
        },
      });
      await audit(
        tx,
        {
          actorUserId: user.id,
          tenantId: tenant.id,
          action: 'registration.submitted',
          entityType: 'school_registration',
          entityId: registration.id,
          after: { slug: input.slug, schoolName: input.schoolName, email: input.adminEmail },
        },
        options,
      );

      return {
        tenantId: tenant.id,
        registrationId: registration.id,
        adminUserId: user.id,
        slug: input.slug,
        email: user.email,
      };
    });
  } catch (error) {
    if (error instanceof SlugUnavailableError) {
      throw new RegistrationError(error.reason === 'taken' ? 'slug_taken' : 'slug_reserved');
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = JSON.stringify(error.meta ?? {});
      throw new RegistrationError(target.includes('email') ? 'email_taken' : 'slug_taken');
    }
    throw error;
  }
}

export type VerifyProblem = 'invalid' | 'expired' | 'used';

export class VerifyError extends Error {
  constructor(readonly problem: VerifyProblem) {
    super(problem);
    this.name = 'VerifyError';
  }
}

/**
 * Confirms an administrator's email from the link we sent. The application
 * then moves to the Super Admin's queue and the Super Admins are told.
 */
export async function verifyEmail(
  db: PrismaClient,
  token: string,
  options: RequestContext & { appUrl: string; now?: Date },
): Promise<{ slug: string; schoolName: string }> {
  const now = options.now ?? new Date();
  const row = await db.verificationToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!row || row.purpose !== 'email_verification') throw new VerifyError('invalid');
  if (row.usedAt) throw new VerifyError('used');
  if (row.expiresAt <= now) throw new VerifyError('expired');

  return db.$transaction(async (tx) => {
    const used = await tx.verificationToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: now },
    });
    if (used.count === 0) throw new VerifyError('used');

    const user = await tx.user.update({
      where: { id: row.userId },
      data: { emailVerifiedAt: now },
    });
    const registration = await tx.schoolRegistration.findFirst({
      where: { adminUserId: user.id, approvalStatus: 'pending_verification' },
      include: { tenant: true },
    });
    if (!registration) throw new VerifyError('invalid');

    await tx.schoolRegistration.update({
      where: { id: registration.id },
      data: {
        approvalStatus: 'pending',
        emailVerified: true,
        emailVerifiedAt: now,
        version: { increment: 1 },
      },
    });
    await tx.tenant.update({
      where: { id: registration.tenantId },
      data: { status: 'pending_approval' },
    });
    // The address is now held until the application is decided.
    await tx.slugReservation.updateMany({
      where: { tenantId: registration.tenantId, reservationStatus: 'held' },
      data: { expiresAt: null },
    });

    const workspaceUrl = `${options.appUrl}/${registration.tenant.slug}`;
    await queueEmail(tx, {
      dedupeKey: `registration-received:${registration.id}`,
      template: 'registration_received',
      to: user.email,
      tenantId: registration.tenantId,
      data: { name: user.name, workspaceUrl },
    });

    const admins = await tx.user.findMany({
      where: { isPlatformAdmin: true, accountStatus: 'active' },
      select: { id: true, email: true },
    });
    const link = `${options.appUrl}/admin/schools/${registration.id}`;
    for (const admin of admins) {
      await queueEmail(tx, {
        dedupeKey: `admin-new-application:${registration.id}:${admin.id}`,
        template: 'admin_new_application',
        to: admin.email,
        data: {
          schoolName: registration.schoolName,
          adminName: registration.administratorName,
          adminEmail: registration.administratorEmail,
          country: registration.country,
          city: registration.city,
          studentCount: registration.studentCount,
          workspaceUrl,
          link,
        },
      });
      await notify(tx, {
        userId: admin.id,
        dedupeKey: `new-application:${registration.id}:${admin.id}`,
        type: 'application.new',
        title: `New application: ${registration.schoolName}`,
        body: `${registration.city}, ${registration.country} · ${registration.studentCount} students`,
        link: `/admin/schools/${registration.id}`,
      });
    }
    await audit(
      tx,
      {
        actorUserId: user.id,
        tenantId: registration.tenantId,
        action: 'registration.email_verified',
        entityType: 'school_registration',
        entityId: registration.id,
      },
      options,
    );
    return { slug: registration.tenant.slug, schoolName: registration.tenant.displayName };
  });
}

/** Sends a fresh verification link when the first one is lost or expired. */
export async function resendVerification(
  db: PrismaClient,
  email: string,
  options: { appUrl: string; now?: Date },
): Promise<void> {
  const now = options.now ?? new Date();
  const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || user.emailVerifiedAt) return;
  const registration = await db.schoolRegistration.findFirst({
    where: { adminUserId: user.id, approvalStatus: 'pending_verification' },
    include: { tenant: { select: { displayName: true } } },
  });
  if (!registration) return;
  const hours = await getSetting(db, 'registration.verification_hours');
  const token = randomToken();
  await db.$transaction(async (tx) => {
    await tx.verificationToken.updateMany({
      where: { userId: user.id, purpose: 'email_verification', usedAt: null },
      data: { usedAt: now },
    });
    await tx.verificationToken.create({
      data: {
        userId: user.id,
        purpose: 'email_verification',
        tokenHash: sha256(token),
        expiresAt: new Date(now.getTime() + hours * HOUR),
      },
    });
    await tx.slugReservation.updateMany({
      where: { tenantId: registration.tenantId, reservationStatus: 'held' },
      data: { expiresAt: new Date(now.getTime() + hours * HOUR) },
    });
    await queueEmail(tx, {
      dedupeKey: `verify-email:${sha256(token).slice(0, 32)}`,
      template: 'verify_email',
      to: user.email,
      tenantId: registration.tenantId,
      data: {
        name: user.name,
        schoolName: registration.tenant.displayName,
        hours,
        link: `${options.appUrl}/verify-email?token=${token}`,
      },
    });
  });
}

/**
 * Removes applications whose email was never verified in time, freeing
 * their address. Nothing else exists for them yet: no approval, no data.
 */
export async function removeUnverifiedApplications(
  db: PrismaClient,
  now = new Date(),
): Promise<number> {
  const hours = await getSetting(db, 'registration.verification_hours');
  const stale = await db.schoolRegistration.findMany({
    where: {
      approvalStatus: 'pending_verification',
      createdAt: { lt: new Date(now.getTime() - hours * HOUR) },
    },
    select: { id: true, tenantId: true, adminUserId: true, requestedSlug: true },
    take: 100,
  });
  for (const registration of stale) {
    await db.$transaction(async (tx) => {
      await audit(tx, {
        action: 'registration.expired_unverified',
        entityType: 'school_registration',
        entityId: registration.id,
        metadata: { slug: registration.requestedSlug },
      });
      await tx.slugReservation.deleteMany({ where: { tenantId: registration.tenantId } });
      // Memberships point at roles, which refuse deletion while in use, so clear them first.
      await tx.schoolMembership.deleteMany({ where: { tenantId: registration.tenantId } });
      await tx.tenant.delete({ where: { id: registration.tenantId } });
      const others = await tx.schoolMembership.count({
        where: { userId: registration.adminUserId },
      });
      const user = await tx.user.findUnique({ where: { id: registration.adminUserId } });
      if (user && others === 0 && !user.isPlatformAdmin && !user.emailVerifiedAt) {
        await tx.user.delete({ where: { id: user.id } });
      }
    });
  }
  return stale.length;
}
