import { Prisma, type PrismaClient } from '@trafiloop/db';

type Db = PrismaClient | Prisma.TransactionClient;

/** Adds an in-app notification once per dedupe key. Returns true when added. */
export async function notify(
  db: Db,
  input: {
    userId: string;
    tenantId?: string | null;
    dedupeKey: string;
    type: string;
    title: string;
    body?: string;
    link?: string;
  },
): Promise<boolean> {
  try {
    await db.notification.create({ data: { ...input, tenantId: input.tenantId ?? null } });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
      return false;
    throw error;
  }
}

export interface RequestContext {
  ip?: string | null;
  userAgent?: string | null;
}

export async function audit(
  db: Db,
  entry: {
    actorUserId?: string | null;
    tenantId?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    before?: unknown;
    after?: unknown;
    metadata?: Record<string, unknown>;
  },
  context: RequestContext = {},
): Promise<void> {
  const json = (v: unknown) =>
    v === undefined
      ? undefined
      : (JSON.parse(
          JSON.stringify(v, (_k, x) => (typeof x === 'bigint' ? x.toString() : x)),
        ) as Prisma.InputJsonValue);
  await db.auditLog.create({
    data: {
      actorUserId: entry.actorUserId ?? null,
      tenantId: entry.tenantId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      before: json(entry.before),
      after: json(entry.after),
      metadata: json(entry.metadata ?? {}) ?? {},
      ipAddress: context.ip?.slice(0, 45) ?? null,
      userAgent: context.userAgent?.slice(0, 500) ?? null,
    },
  });
}
