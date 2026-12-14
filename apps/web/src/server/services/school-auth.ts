import type { PrismaClient, User } from '@trafiloop/db';
import { checkSlug, passwordSchema } from '@trafiloop/shared';
import { checkPassword, LOGIN_MESSAGES, type LoginProblem } from '../auth/login';
import { createSession, revokeAllSessions, SCHOOL_SESSION_DAYS } from '../auth/sessions';
import { hashPassword, randomToken, sha256, verifyPassword } from '../crypto';
import { queueEmail } from '../mail/outbox';
import { audit, type RequestContext } from '../messages';

type Context = RequestContext & { now?: Date };

export type SchoolLoginProblem = LoginProblem | 'not_open';

export type SchoolLoginResult =
  | { ok: true; token: string; user: User; tenantId: string; slug: string }
  | { ok: false; problem: SchoolLoginProblem; lockedUntil?: Date };

export const SCHOOL_LOGIN_MESSAGES: Record<SchoolLoginProblem, string> = {
  ...LOGIN_MESSAGES,
  not_open: 'This workspace is not open for sign-in.',
};

/**
 * Signs a staff member in to one school. The password must be right, the
 * person must be an active member of this school, and the school must be
 * approved. Someone who belongs to another school gets the same answer as a
 * wrong password, so the page never tells who has an account where. The
 * session it creates works for this school only.
 */
export async function signInToSchool(
  db: PrismaClient,
  input: { slug: string; email: string; password: string; host: string },
  context: Context = {},
): Promise<SchoolLoginResult> {
  const check = checkSlug(input.slug);
  const tenant = check.ok ? await db.tenant.findUnique({ where: { slug: check.slug } }) : null;
  if (!tenant || tenant.status !== 'active') {
    return { ok: false, problem: 'not_open' };
  }
  const result = await checkPassword(
    db,
    { email: input.email, password: input.password, host: `${input.host}/${tenant.slug}` },
    context,
  );
  if (!result.ok) return result;
  const membership = await db.schoolMembership.findUnique({
    where: { tenantId_userId: { tenantId: tenant.id, userId: result.user.id } },
  });
  if (!membership || membership.status !== 'active') {
    return { ok: false, problem: 'invalid' };
  }
  const { token } = await createSession(
    db,
    {
      userId: result.user.id,
      tenantId: tenant.id,
      host: input.host,
      lifetimeMs: SCHOOL_SESSION_DAYS * 86_400_000,
    },
    context,
  );
  await audit(
    db,
    {
      actorUserId: result.user.id,
      tenantId: tenant.id,
      action: 'school.signed_in',
      entityType: 'user',
      entityId: result.user.id,
    },
    context,
  );
  return { ok: true, token, user: result.user, tenantId: tenant.id, slug: tenant.slug };
}

export const RESET_TOKEN_MINUTES = 60;

/**
 * Emails a reset link if the address belongs to an account. It answers the
 * same way either way, so it never reveals whether an account exists. A new
 * link replaces any earlier one.
 */
export async function requestPasswordReset(
  db: PrismaClient,
  input: { email: string; slug?: string },
  { appUrl, now = new Date() }: { appUrl: string; now?: Date },
): Promise<void> {
  const email = input.email.trim().toLowerCase().slice(0, 254);
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.accountStatus === 'disabled') return;
  const check = input.slug ? checkSlug(input.slug) : null;
  const token = randomToken();
  await db.$transaction(async (tx) => {
    await tx.verificationToken.updateMany({
      where: { userId: user.id, purpose: 'password_reset', usedAt: null },
      data: { usedAt: now },
    });
    await tx.verificationToken.create({
      data: {
        userId: user.id,
        purpose: 'password_reset',
        tokenHash: sha256(token),
        expiresAt: new Date(now.getTime() + RESET_TOKEN_MINUTES * 60_000),
      },
    });
    const link = new URL('/reset-password', appUrl);
    link.searchParams.set('token', token);
    if (check?.ok) link.searchParams.set('school', check.slug);
    await queueEmail(tx, {
      dedupeKey: `password-reset:${sha256(token).slice(0, 32)}`,
      template: 'password_reset',
      to: user.email,
      data: { name: user.name, link: link.toString() },
    });
  });
}

export type ResetProblem = 'invalid_link' | 'weak_password';

export class ResetError extends Error {
  constructor(readonly problem: ResetProblem) {
    super(problem);
    this.name = 'ResetError';
  }
}

/**
 * Sets a new password from a reset link. The link works once and for one
 * hour. Every existing session of the account is signed out.
 */
export async function resetPassword(
  db: PrismaClient,
  token: string,
  newPassword: string,
  context: Context = {},
): Promise<{ userId: string }> {
  const now = context.now ?? new Date();
  if (!passwordSchema.safeParse(newPassword).success) throw new ResetError('weak_password');
  if (!token || token.length > 100) throw new ResetError('invalid_link');
  const row = await db.verificationToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!row || row.purpose !== 'password_reset' || row.usedAt || row.expiresAt <= now) {
    throw new ResetError('invalid_link');
  }
  const passwordHash = await hashPassword(newPassword);
  await db.$transaction(async (tx) => {
    const used = await tx.verificationToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: now },
    });
    if (used.count === 0) throw new ResetError('invalid_link');
    await tx.user.update({
      where: { id: row.userId },
      data: { passwordHash, passwordChangedAt: now, failedLoginCount: 0, lockedUntil: null },
    });
    // Choosing a password from an invitation also proves the email address
    // and accepts the invitations waiting for it.
    await tx.user.updateMany({
      where: { id: row.userId, emailVerifiedAt: null },
      data: { emailVerifiedAt: now },
    });
    await tx.schoolMembership.updateMany({
      where: { userId: row.userId, status: 'invited' },
      data: { status: 'active' },
    });
    await audit(
      tx,
      {
        actorUserId: row.userId,
        action: 'user.password_reset',
        entityType: 'user',
        entityId: row.userId,
      },
      context,
    );
  });
  await revokeAllSessions(db, row.userId);
  return { userId: row.userId };
}

/** Changes the password of a signed-in person after checking the current one. */
export async function changePassword(
  db: PrismaClient,
  userId: string,
  input: { current: string; next: string },
  context: Context = {},
): Promise<'ok' | 'wrong_current' | 'weak_password'> {
  const now = context.now ?? new Date();
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(input.current, user.passwordHash))) return 'wrong_current';
  if (!passwordSchema.safeParse(input.next).success) return 'weak_password';
  await db.user.update({
    where: { id: userId },
    // Every session made before this moment stops working; the caller starts a new one.
    data: { passwordHash: await hashPassword(input.next), passwordChangedAt: now },
  });
  await audit(
    db,
    { actorUserId: userId, action: 'user.password_changed', entityType: 'user', entityId: userId },
    context,
  );
  return 'ok';
}

/**
 * Emails someone the sign-in addresses of every school they belong to, for
 * people who forgot their school's address. Answers the same way whether or
 * not the email has an account.
 */
export async function sendWorkspaceLinks(
  db: PrismaClient,
  emailInput: string,
  { appUrl, now = new Date() }: { appUrl: string; now?: Date },
): Promise<void> {
  const email = emailInput.trim().toLowerCase().slice(0, 254);
  const user = await db.user.findUnique({
    where: { email },
    include: {
      memberships: {
        where: { status: 'active', tenant: { status: 'active' } },
        include: { tenant: true },
      },
    },
  });
  if (!user || user.memberships.length === 0) return;
  // At most one email an hour per address.
  const hour = Math.floor(now.getTime() / 3_600_000);
  await queueEmail(db, {
    dedupeKey: `workspace-links:${sha256(email).slice(0, 24)}:${hour}`,
    template: 'workspace_links',
    to: user.email,
    data: {
      name: user.name,
      links: user.memberships
        .map((m) => `${m.tenant.displayName}: ${appUrl}/${m.tenant.slug}/login`)
        .join('\n'),
    },
  });
}
