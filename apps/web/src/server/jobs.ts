import 'server-only';
import type { PrismaClient } from '@trafiloop/db';
import { processOutbox, type MailTransport } from './mail/outbox';
import { removeExpiredSessions } from './auth/sessions';
import { removeUnverifiedApplications } from './services/registration';
import { runSubscriptionJobs } from './services/subscription';

export type JobName = 'outbox' | 'unverified_cleanup' | 'subscriptions' | 'session_cleanup';

export interface JobReport {
  name: JobName;
  ok: boolean;
  result?: unknown;
  error?: string;
  ms: number;
}

/**
 * Every scheduled job, in the order they run. Hostinger's cron calls
 * /api/cron every few minutes; each job is safe to run twice, so an
 * overlapping or repeated call never sends an email twice or changes a
 * school twice.
 */
export async function runJobs(
  db: PrismaClient,
  {
    transport,
    appUrl,
    now = new Date(),
    only,
  }: { transport: MailTransport | null; appUrl: string; now?: Date; only?: JobName[] },
): Promise<JobReport[]> {
  const jobs: [JobName, () => Promise<unknown>][] = [
    ['unverified_cleanup', () => removeUnverifiedApplications(db, now)],
    ['subscriptions', () => runSubscriptionJobs(db, { appUrl, now })],
    ['session_cleanup', () => removeExpiredSessions(db, now)],
    // Email goes last so messages queued by the jobs above leave in the same run.
    ['outbox', () => processOutbox(db, transport, { now })],
  ];
  const reports: JobReport[] = [];
  for (const [name, run] of jobs) {
    if (only && !only.includes(name)) continue;
    const started = Date.now();
    try {
      reports.push({ name, ok: true, result: await run(), ms: Date.now() - started });
    } catch (error) {
      console.error(`job ${name} failed`, error);
      reports.push({
        name,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
        ms: Date.now() - started,
      });
    }
  }
  return reports;
}
