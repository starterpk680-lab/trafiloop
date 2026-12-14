import type { PrismaClient, User } from '@trafiloop/db';
import { hashPassword, needsRehash, verifyPassword } from '../crypto';
import type { RequestContext } from '../messages';

/** Failed sign-ins in a row before an account is locked for a while. */
export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 15;

export type LoginProblem = 'invalid' | 'locked' | 'disabled';

export type LoginResult =
  { ok: true; user: User } | { ok: false; problem: LoginProblem; lockedUntil?: Date };

// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
let dummyHash: Promise<string> | undefined;

/**
 * Checks an email and password, records the attempt, and locks the account
 * for LOCK_MINUTES after MAX_FAILED_LOGINS failures in a row. The answer never
 * says whether the email exists.
 */
export async function checkPassword(
  db: PrismaClient,
  input: { email: string; password: string; host: string },
  context: RequestContext & { now?: Date } = {},
): Promise<LoginResult> {
  const now = context.now ?? new Date();
  const email = input.email.trim().toLowerCase().slice(0, 254);
  const record = async (succeeded: boolean, reason?: string) =>
    db.loginAttempt.create({
      data: {
        email,
        host: input.host.slice(0, 253),
        ipAddress: context.ip?.slice(0, 45) ?? null,
        userAgent: context.userAgent?.slice(0, 500) ?? null,
        succeeded,
        reason: reason ?? null,
      },
    });

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    dummyHash ??= hashPassword('not-a-real-password-0');
    await verifyPassword(input.password, await dummyHash);
    await record(false, 'unknown_email');
    return { ok: false, problem: 'invalid' };
  }
  if (user.accountStatus === 'disabled') {
    await record(false, 'disabled');
    return { ok: false, problem: 'disabled' };
  }
  if (user.lockedUntil && user.lockedUntil > now) {
    await record(false, 'locked');
    return { ok: false, problem: 'locked', lockedUntil: user.lockedUntil };
  }

  if (!(await verifyPassword(input.password, user.passwordHash))) {
    const failures = user.failedLoginCount + 1;
    const lockedUntil =
      failures >= MAX_FAILED_LOGINS ? new Date(now.getTime() + LOCK_MINUTES * 60_000) : null;
    await db.user.update({
      where: { id: user.id },
      data: { failedLoginCount: lockedUntil ? 0 : failures, lockedUntil },
    });
    await record(false, lockedUntil ? 'wrong_password_locked' : 'wrong_password');
    return lockedUntil
      ? { ok: false, problem: 'locked', lockedUntil }
      : { ok: false, problem: 'invalid' };
  }

  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      failedLoginCount: 0,
      lockedUntil: null,
      lastLoginAt: now,
      ...(needsRehash(user.passwordHash)
        ? { passwordHash: await hashPassword(input.password) }
        : {}),
    },
  });
  await record(true);
  return { ok: true, user: updated };
}

export const LOGIN_MESSAGES: Record<LoginProblem, string> = {
  invalid: 'The email or password is not right.',
  locked: `Too many failed attempts. The account is locked for ${LOCK_MINUTES} minutes.`,
  disabled: 'This account is disabled. Contact your administrator.',
};
