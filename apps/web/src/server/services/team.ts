import { Prisma, type PrismaClient } from '@trafiloop/db';
import { OWNER_ROLE_KEY } from '@trafiloop/shared';
import { z } from 'zod';
import { hashPassword, randomToken, sha256 } from '../crypto';
import { queueEmail } from '../mail/outbox';
import { audit, type RequestContext } from '../messages';

export const INVITE_HOURS = 72;

export type TeamProblem =
  | 'already_member'
  | 'role_not_found'
  | 'not_found'
  | 'owner_protected'
  | 'self'
  | 'platform_account';

export class TeamError extends Error {
  constructor(
    readonly problem: TeamProblem,
    readonly field?: string,
  ) {
    super(problem);
  }
}

export const TEAM_MESSAGES: Record<TeamProblem, string> = {
  already_member: 'This person is already on your team.',
  role_not_found: 'Choose one of the roles in the list.',
  not_found: 'That team member could not be found.',
  owner_protected: 'The school owner’s access cannot be changed here.',
  self: 'You cannot change your own access.',
  platform_account: 'This email belongs to a Trafiloop administrator account. Use another email.',
};

export const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Enter their name').max(120),
  email: z.email('Enter a valid email address').trim().toLowerCase().max(254),
  roleId: z.string().length(36, 'Choose a role'),
});

interface Actor extends RequestContext {
  userId: string;
}

interface Options {
  appUrl: string;
  now?: Date;
}

/** Everyone who can sign in to this school, with their role. */
export async function teamMembers(db: PrismaClient, tenantId: string) {
  return db.schoolMembership.findMany({
    where: { tenantId },
    orderBy: [{ status: 'asc' }, { createdAt: 'asc' }],
    include: {
      role: true,
      user: { select: { id: true, name: true, email: true, lastLoginAt: true } },
    },
  });
}

/** Roles a member can be given: every role except owner. */
export async function assignableRoles(db: PrismaClient, tenantId: string) {
  return db.role.findMany({
    where: { tenantId, key: { not: OWNER_ROLE_KEY } },
    orderBy: { name: 'asc' },
  });
}

/**
 * Adds a person to the school. Someone new gets an email to choose their
 * password; someone who already has a Trafiloop account gets access at once.
 */
export async function inviteMember(
  db: PrismaClient,
  tenantId: string,
  input: z.input<typeof inviteSchema>,
  actor: Actor,
  { appUrl, now = new Date() }: Options,
) {
  const data = inviteSchema.parse(input);
  const tenant = await db.tenant.findUniqueOrThrow({ where: { id: tenantId } });
  const role = await db.role.findFirst({
    where: { id: data.roleId, tenantId, key: { not: OWNER_ROLE_KEY } },
  });
  if (!role) throw new TeamError('role_not_found', 'roleId');
  const inviter = await db.user.findUniqueOrThrow({ where: { id: actor.userId } });
  const loginUrl = `${appUrl}/${tenant.slug}/login`;

  const existing = await db.user.findUnique({ where: { email: data.email } });
  if (existing?.isPlatformAdmin) throw new TeamError('platform_account', 'email');

  try {
    return await db.$transaction(async (tx) => {
      let userId: string;
      let token: string | null = null;
      if (existing) {
        userId = existing.id;
      } else {
        const user = await tx.user.create({
          data: {
            name: data.name,
            email: data.email,
            // Nobody knows this password; the invitation link replaces it.
            passwordHash: await hashPassword(randomToken()),
          },
        });
        userId = user.id;
        token = randomToken();
        await tx.verificationToken.create({
          data: {
            userId,
            purpose: 'password_reset',
            tokenHash: sha256(token),
            expiresAt: new Date(now.getTime() + INVITE_HOURS * 3_600_000),
          },
        });
      }
      const membership = await tx.schoolMembership.create({
        data: { tenantId, userId, roleId: role.id, status: token ? 'invited' : 'active' },
      });

      const common = {
        name: existing?.name ?? data.name,
        schoolName: tenant.displayName,
        inviter: inviter.name,
        role: role.name,
        loginUrl,
      };
      if (token) {
        const link = new URL('/reset-password', appUrl);
        link.searchParams.set('token', token);
        link.searchParams.set('school', tenant.slug);
        await queueEmail(tx, {
          dedupeKey: `team-invitation:${membership.id}:${sha256(token).slice(0, 16)}`,
          template: 'team_invitation',
          to: data.email,
          tenantId,
          data: { ...common, link: link.toString() },
        });
      } else {
        await queueEmail(tx, {
          dedupeKey: `team-added:${membership.id}`,
          template: 'team_added',
          to: data.email,
          tenantId,
          data: common,
        });
      }
      await audit(
        tx,
        {
          actorUserId: actor.userId,
          tenantId,
          action: 'member.invited',
          entityType: 'school_membership',
          entityId: membership.id,
          after: { email: data.email, role: role.key, status: membership.status },
        },
        actor,
      );
      return membership;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new TeamError('already_member', 'email');
    }
    throw error;
  }
}

async function editableMember(
  db: PrismaClient,
  tenantId: string,
  membershipId: string,
  actor: Actor,
) {
  const membership = await db.schoolMembership.findFirst({
    where: { id: membershipId, tenantId },
    include: { role: true, user: true },
  });
  if (!membership) throw new TeamError('not_found');
  if (membership.userId === actor.userId) throw new TeamError('self');
  if (membership.role.key === OWNER_ROLE_KEY) throw new TeamError('owner_protected');
  return membership;
}

export async function changeMemberRole(
  db: PrismaClient,
  tenantId: string,
  membershipId: string,
  roleId: string,
  actor: Actor,
) {
  const membership = await editableMember(db, tenantId, membershipId, actor);
  const role = await db.role.findFirst({
    where: { id: roleId, tenantId, key: { not: OWNER_ROLE_KEY } },
  });
  if (!role) throw new TeamError('role_not_found', 'roleId');
  if (role.id === membership.roleId) return;
  await db.schoolMembership.update({ where: { id: membership.id }, data: { roleId: role.id } });
  await audit(
    db,
    {
      actorUserId: actor.userId,
      tenantId,
      action: 'member.role_changed',
      entityType: 'school_membership',
      entityId: membership.id,
      before: { role: membership.role.key },
      after: { role: role.key },
    },
    actor,
  );
}

/** Turns a member's access off or back on. Turning it off signs them out of this school. */
export async function setMemberAccess(
  db: PrismaClient,
  tenantId: string,
  membershipId: string,
  enabled: boolean,
  actor: Actor,
) {
  const membership = await editableMember(db, tenantId, membershipId, actor);
  if (enabled && membership.status !== 'disabled') return;
  if (!enabled && membership.status === 'disabled') return;
  const status = enabled
    ? membership.user.emailVerifiedAt || membership.user.lastLoginAt
      ? 'active'
      : 'invited'
    : 'disabled';
  await db.$transaction(async (tx) => {
    await tx.schoolMembership.update({ where: { id: membership.id }, data: { status } });
    if (!enabled) {
      await tx.session.deleteMany({ where: { userId: membership.userId, tenantId } });
    }
    await audit(
      tx,
      {
        actorUserId: actor.userId,
        tenantId,
        action: enabled ? 'member.enabled' : 'member.disabled',
        entityType: 'school_membership',
        entityId: membership.id,
        before: { status: membership.status },
        after: { status },
      },
      actor,
    );
  });
}

/** Sends a fresh invitation link to someone who has not chosen a password yet. */
export async function resendInvitation(
  db: PrismaClient,
  tenantId: string,
  membershipId: string,
  actor: Actor,
  { appUrl, now = new Date() }: Options,
) {
  const membership = await editableMember(db, tenantId, membershipId, actor);
  if (membership.status !== 'invited') return false;
  const tenant = await db.tenant.findUniqueOrThrow({ where: { id: tenantId } });
  const inviter = await db.user.findUniqueOrThrow({ where: { id: actor.userId } });
  const token = randomToken();
  await db.$transaction(async (tx) => {
    await tx.verificationToken.updateMany({
      where: { userId: membership.userId, purpose: 'password_reset', usedAt: null },
      data: { usedAt: now },
    });
    await tx.verificationToken.create({
      data: {
        userId: membership.userId,
        purpose: 'password_reset',
        tokenHash: sha256(token),
        expiresAt: new Date(now.getTime() + INVITE_HOURS * 3_600_000),
      },
    });
    const link = new URL('/reset-password', appUrl);
    link.searchParams.set('token', token);
    link.searchParams.set('school', tenant.slug);
    await queueEmail(tx, {
      dedupeKey: `team-invitation:${membership.id}:${sha256(token).slice(0, 16)}`,
      template: 'team_invitation',
      to: membership.user.email,
      tenantId,
      data: {
        name: membership.user.name,
        schoolName: tenant.displayName,
        inviter: inviter.name,
        role: membership.role.name,
        loginUrl: `${appUrl}/${tenant.slug}/login`,
        link: link.toString(),
      },
    });
  });
  return true;
}
