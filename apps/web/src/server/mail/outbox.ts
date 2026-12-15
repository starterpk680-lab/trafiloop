import { Prisma, type PrismaClient } from '@trafiloop/db';
import { after } from 'next/server';
import { render, type TemplateName } from './templates';

type Db = PrismaClient | Prisma.TransactionClient;

export interface EmailToQueue {
  /** Stable key for this one email, e.g. trial-reminder-3d:<subscription id>. */
  dedupeKey: string;
  template: TemplateName;
  to: string;
  data: Record<string, string | number | undefined>;
  tenantId?: string | null;
  scheduledFor?: Date;
}

/**
 * Adds an email to the outbox, once. A second call with the same dedupe key
 * does nothing, so a retried job can never send the same email twice.
 * Returns true when this call added it.
 */
export async function queueEmail(db: Db, email: EmailToQueue): Promise<boolean> {
  // Render now so a broken template fails the transaction that asked for it.
  render(email.template, email.data);
  try {
    await db.emailOutbox.create({
      data: {
        dedupeKey: email.dedupeKey,
        template: email.template,
        toEmail: email.to.toLowerCase(),
        data: email.data as Prisma.InputJsonValue,
        tenantId: email.tenantId ?? null,
        scheduledFor: email.scheduledFor ?? new Date(),
      },
    });
    if (!email.scheduledFor || email.scheduledFor <= new Date()) sendSoon();
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
      return false;
    throw error;
  }
}

/**
 * Sends due emails right after the current request finishes, so a
 * verification link arrives at once instead of waiting for the cron job.
 * Outside a request (the cron job itself, tests) there is nothing to do:
 * the cron job sends whatever is left.
 */
function sendSoon(): void {
  try {
    after(async () => {
      const [{ db }, { mailTransport }] = await Promise.all([
        import('../db'),
        import('./transport'),
      ]);
      const transport = mailTransport();
      if (transport) await processOutbox(db(), transport, { limit: 10 });
    });
  } catch {
    // Not inside a request.
  }
}

export interface MailTransport {
  send(message: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<string | undefined>;
}

const MAX_ATTEMPTS = 6;

/** Minutes to wait before the next try: 1, 4, 16, 64, 256. */
function backoffMinutes(attempts: number): number {
  return 4 ** (attempts - 1);
}

export interface OutboxRun {
  sent: number;
  failed: number;
  skipped: number;
}

/**
 * Sends due emails. Each row is claimed with a conditional update, so two
 * runs at once never send the same row. Rows stuck in "sending" for more
 * than 10 minutes (a crash mid-send) are tried again.
 */
export async function processOutbox(
  db: PrismaClient,
  transport: MailTransport | null,
  {
    limit = 25,
    now = new Date(),
    tenantIds,
  }: {
    limit?: number;
    now?: Date;
    /** Only these schools' mail (tests). */ tenantIds?: string[];
  } = {},
): Promise<OutboxRun> {
  const run: OutboxRun = { sent: 0, failed: 0, skipped: 0 };
  if (!transport) return run;

  await db.emailOutbox.updateMany({
    where: { status: 'sending', scheduledFor: { lt: new Date(now.getTime() - 10 * 60_000) } },
    data: { status: 'pending' },
  });

  const due = await db.emailOutbox.findMany({
    where: {
      status: 'pending',
      scheduledFor: { lte: now },
      ...(tenantIds ? { tenantId: { in: tenantIds } } : {}),
    },
    orderBy: { scheduledFor: 'asc' },
    take: limit,
    select: { id: true },
  });

  for (const { id } of due) {
    const claimed = await db.emailOutbox.updateMany({
      where: { id, status: 'pending' },
      data: { status: 'sending', attempts: { increment: 1 }, scheduledFor: now },
    });
    if (claimed.count === 0) {
      run.skipped += 1;
      continue;
    }
    const row = await db.emailOutbox.findUniqueOrThrow({ where: { id } });
    try {
      const message = render(row.template, row.data as Record<string, string>);
      const providerId = await transport.send({ to: row.toEmail, ...message });
      await db.emailOutbox.update({
        where: { id },
        data: {
          status: 'sent',
          sentAt: new Date(),
          providerId: providerId ?? null,
          lastError: null,
        },
      });
      run.sent += 1;
    } catch (error) {
      const finalTry = row.attempts >= MAX_ATTEMPTS;
      await db.emailOutbox.update({
        where: { id },
        data: {
          status: finalTry ? 'failed' : 'pending',
          lastError: error instanceof Error ? error.message.slice(0, 2000) : String(error),
          scheduledFor: new Date(now.getTime() + backoffMinutes(row.attempts) * 60_000),
        },
      });
      run.failed += 1;
    }
  }
  return run;
}
