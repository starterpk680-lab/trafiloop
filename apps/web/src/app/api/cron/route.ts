import { safeEqual } from '@/server/crypto';
import { db } from '@/server/db';
import { appUrl, env } from '@/server/env';
import { runJobs } from '@/server/jobs';
import { mailTransport } from '@/server/mail/transport';

export const dynamic = 'force-dynamic';
export const maxDuration = 110;

let running = false;

/**
 * Runs the scheduled jobs. Call it every 5 minutes from Hostinger's cron:
 *   wget -qO- "https://<domain>/api/cron?key=<CRON_SECRET>"
 * or send the secret as "Authorization: Bearer <CRON_SECRET>".
 */
async function handle(request: Request): Promise<Response> {
  const secret = env().CRON_SECRET;
  if (!secret) return Response.json({ error: 'CRON_SECRET is not set.' }, { status: 503 });
  const header = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  const given = header ?? new URL(request.url).searchParams.get('key') ?? '';
  if (!safeEqual(given, secret)) return Response.json({ error: 'Not allowed.' }, { status: 401 });

  if (running) return Response.json({ skipped: 'A run is already in progress.' }, { status: 202 });
  running = true;
  try {
    const jobs = await runJobs(db(), { transport: mailTransport(), appUrl: appUrl() });
    return Response.json(
      { ok: jobs.every((j) => j.ok), jobs },
      { headers: { 'cache-control': 'no-store' } },
    );
  } finally {
    running = false;
  }
}

export const GET = handle;
export const POST = handle;
