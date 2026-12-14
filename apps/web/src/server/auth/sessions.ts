import type { PrismaClient, Session, User } from '@trafiloop/db';
import { randomToken, sha256 } from '../crypto';
import type { RequestContext } from '../messages';

export const ADMIN_SESSION_HOURS = 12;
export const SCHOOL_SESSION_DAYS = 7;
const TOUCH_EVERY_MS = 5 * 60_000;

export interface NewSession {
  userId: string;
  tenantId: string | null;
  host: string;
  mfaPassed?: boolean;
  lifetimeMs: number;
}

/** Creates a session and returns the raw token for the cookie. Only its hash is stored. */
export async function createSession(
  db: PrismaClient,
  input: NewSession,
  context: RequestContext & { now?: Date } = {},
): Promise<{ token: string; session: Session }> {
  const now = context.now ?? new Date();
  const token = randomToken();
  const session = await db.session.create({
    data: {
      tokenHash: sha256(token),
      userId: input.userId,
      tenantId: input.tenantId,
      host: input.host.slice(0, 253),
      mfaPassed: input.mfaPassed ?? false,
      ipAddress: context.ip?.slice(0, 45) ?? null,
      userAgent: context.userAgent?.slice(0, 500) ?? null,
      createdAt: now,
      lastSeenAt: now,
      expiresAt: new Date(now.getTime() + input.lifetimeMs),
    },
  });
  return { token, session };
}

export type ActiveSession = Session & { user: User };

/**
 * Finds the live session for a cookie token. A session belongs to one place:
 * the platform console (tenantId null) or one school. Asking with the wrong
 * tenant gives null, so a school's cookie never opens another school.
 */
export async function findSession(
  db: PrismaClient,
  token: string | undefined,
  scope: { tenantId: string | null },
  now = new Date(),
): Promise<ActiveSession | null> {
  if (!token || token.length > 100) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });
  if (!session || session.revokedAt || session.expiresAt <= now) return null;
  if (session.tenantId !== scope.tenantId) return null;
  if (session.user.accountStatus !== 'active') return null;
  if (session.user.passwordChangedAt && session.user.passwordChangedAt > session.createdAt)
    return null;
  if (now.getTime() - session.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
    await db.session.update({ where: { id: session.id }, data: { lastSeenAt: now } });
  }
  return session;
}

export async function revokeSession(db: PrismaClient, token: string | undefined): Promise<void> {
  if (!token) return;
  await db.session.updateMany({
    where: { tokenHash: sha256(token), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllSessions(db: PrismaClient, userId: string): Promise<void> {
  await db.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function removeExpiredSessions(db: PrismaClient, now = new Date()): Promise<number> {
  const old = new Date(now.getTime() - 30 * 86_400_000);
  const result = await db.session.deleteMany({
    where: { OR: [{ expiresAt: { lt: now } }, { revokedAt: { lt: old } }] },
  });
  return result.count;
}
