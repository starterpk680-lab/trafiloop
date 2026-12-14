import type { PrismaClient, User } from '@trafiloop/db';
import { passwordSchema } from '@trafiloop/shared';
import { decrypt, encrypt, hashPassword } from '../crypto';
import { audit, type RequestContext } from '../messages';
import { generateTotpSecret, otpauthUrl, verifyTotp } from '../totp';

export class SetupError extends Error {
  constructor(readonly problem: 'already_done' | 'email_taken' | 'weak_password') {
    super(problem);
    this.name = 'SetupError';
  }
}

export async function platformAdminCount(db: PrismaClient): Promise<number> {
  return db.user.count({ where: { isPlatformAdmin: true } });
}

/** Creates the first Super Admin. Works only while there is none. */
export async function createFirstAdmin(
  db: PrismaClient,
  input: { name: string; email: string; password: string },
  context: RequestContext = {},
): Promise<User> {
  if (!passwordSchema.safeParse(input.password).success) throw new SetupError('weak_password');
  const passwordHash = await hashPassword(input.password);
  return db.$transaction(async (tx) => {
    if ((await tx.user.count({ where: { isPlatformAdmin: true } })) > 0)
      throw new SetupError('already_done');
    const email = input.email.trim().toLowerCase();
    if (await tx.user.findUnique({ where: { email } })) throw new SetupError('email_taken');
    const user = await tx.user.create({
      data: {
        name: input.name.trim().slice(0, 120),
        email,
        passwordHash,
        emailVerifiedAt: new Date(),
        isPlatformAdmin: true,
      },
    });
    await audit(
      tx,
      {
        actorUserId: user.id,
        action: 'admin.created_first',
        entityType: 'user',
        entityId: user.id,
      },
      context,
    );
    return user;
  });
}

/**
 * Gives an admin without MFA a new secret to add to their authenticator app.
 * The secret is stored encrypted and only switched on once a code matches.
 */
export async function startMfaEnrolment(
  db: PrismaClient,
  user: User,
  appSecret: string,
): Promise<{ secret: string; url: string }> {
  if (user.mfaEnabledAt) throw new Error('MFA is already set up.');
  let secret: string;
  try {
    secret = user.mfaSecret ? decrypt(user.mfaSecret, appSecret) : '';
  } catch {
    secret = '';
  }
  if (!secret) {
    secret = generateTotpSecret();
    await db.user.update({
      where: { id: user.id },
      data: { mfaSecret: encrypt(secret, appSecret) },
    });
  }
  return { secret, url: otpauthUrl(secret, user.email) };
}

export const MAX_MFA_FAILURES = 5;

/**
 * Checks an authenticator code for a signed-in admin's session. A correct
 * code marks the session as fully signed in and, on first use, switches MFA
 * on. Five wrong codes end the session.
 */
export async function completeMfa(
  db: PrismaClient,
  sessionId: string,
  user: User,
  code: string,
  appSecret: string,
  context: RequestContext & { now?: Date } = {},
): Promise<'ok' | 'wrong' | 'ended'> {
  const now = context.now ?? new Date();
  if (!user.mfaSecret) return 'wrong';
  const ok = verifyTotp(decrypt(user.mfaSecret, appSecret), code, now.getTime());
  await db.loginAttempt.create({
    data: {
      email: user.email,
      host: 'admin-mfa',
      ipAddress: context.ip?.slice(0, 45) ?? null,
      userAgent: context.userAgent?.slice(0, 500) ?? null,
      succeeded: ok,
      reason: ok ? 'mfa' : 'mfa_wrong',
    },
  });
  if (!ok) {
    const since = new Date(now.getTime() - 15 * 60_000);
    const failures = await db.loginAttempt.count({
      where: { email: user.email, reason: 'mfa_wrong', createdAt: { gte: since } },
    });
    if (failures >= MAX_MFA_FAILURES) {
      await db.session.update({ where: { id: sessionId }, data: { revokedAt: now } });
      return 'ended';
    }
    return 'wrong';
  }
  await db.session.update({ where: { id: sessionId }, data: { mfaPassed: true } });
  if (!user.mfaEnabledAt) {
    await db.user.update({ where: { id: user.id }, data: { mfaEnabledAt: now } });
    await audit(
      db,
      { actorUserId: user.id, action: 'admin.mfa_enabled', entityType: 'user', entityId: user.id },
      context,
    );
  }
  await audit(
    db,
    { actorUserId: user.id, action: 'admin.signed_in', entityType: 'user', entityId: user.id },
    context,
  );
  return 'ok';
}
