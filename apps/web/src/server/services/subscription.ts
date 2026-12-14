import type { Prisma, PrismaClient, Subscription } from '@trafiloop/db';
import { OWNER_ROLE_KEY } from '@trafiloop/shared';
import { DAY_MS, daysLeft, formatDate } from '../format';
import { queueEmail } from '../mail/outbox';
import { notify } from '../messages';
import { getSetting } from '../settings';

type Db = PrismaClient | Prisma.TransactionClient;

/** What a signed-in school can use right now. */
export type AccessLevel = 'full' | 'billing_only';

export type AccessPhase = 'trial' | 'paid' | 'grace' | 'expired' | 'cancelled' | 'none';

export interface AccessState {
  level: AccessLevel;
  phase: AccessPhase;
  /** When the current phase ends, if it ends. */
  endsAt: Date | null;
  daysLeft: number | null;
}

type SubscriptionTimes = Pick<
  Subscription,
  'status' | 'trialEndAt' | 'graceEndAt' | 'currentPeriodEnd'
>;

/**
 * Works out access from the subscription and the clock alone, so a trial
 * that has just run out locks the school straight away, even if the
 * scheduled job has not run yet. School data is never removed: a school
 * without full access can still sign in and reach its billing page.
 */
export function accessFor(
  sub: SubscriptionTimes | null,
  now = new Date(),
  { graceDays = 0 }: { graceDays?: number } = {},
): AccessState {
  const state = (level: AccessLevel, phase: AccessPhase, endsAt: Date | null): AccessState => ({
    level,
    phase,
    endsAt,
    daysLeft: endsAt ? daysLeft(endsAt, now) : null,
  });
  if (!sub) return state('billing_only', 'none', null);

  const afterEnd = (end: Date | null, phase: AccessPhase): AccessState => {
    if (end && end > now) return state('full', phase, end);
    // The job that moves the school into grace has not run yet: give the grace it will give.
    if (end && graceDays > 0) {
      const graceEnd = new Date(end.getTime() + graceDays * DAY_MS);
      if (graceEnd > now) return state('full', 'grace', graceEnd);
    }
    return state('billing_only', 'expired', end);
  };

  switch (sub.status) {
    case 'trialing':
      return afterEnd(sub.trialEndAt, 'trial');
    case 'active':
      return afterEnd(sub.currentPeriodEnd, 'paid');
    case 'grace':
    case 'past_due':
      return sub.graceEndAt && sub.graceEndAt > now
        ? state('full', 'grace', sub.graceEndAt)
        : state('billing_only', 'expired', sub.graceEndAt);
    case 'cancelled':
      return state('billing_only', 'cancelled', null);
    case 'expired':
      return state('billing_only', 'expired', null);
    case 'pending_activation':
      return state('billing_only', 'none', null);
  }
}

/** The grace length in days, or 0 when grace is switched off. */
export async function graceDaysSetting(db: Db): Promise<number> {
  const enabled = await getSetting(db, 'trial.grace_enabled');
  return enabled ? await getSetting(db, 'trial.grace_days') : 0;
}

/** A school's current subscription: the open one, or else the newest. */
export async function currentSubscription(db: Db, tenantId: string) {
  return db.subscription.findFirst({
    where: { tenantId },
    orderBy: [{ openTenantId: 'desc' }, { createdAt: 'desc' }],
    include: { plan: true },
  });
}

/** The school owner, who receives billing emails and notices. */
export async function schoolOwner(db: Db, tenantId: string) {
  const membership = await db.schoolMembership.findFirst({
    where: { tenantId, status: 'active', role: { key: OWNER_ROLE_KEY } },
    orderBy: { createdAt: 'asc' },
    include: { user: true },
  });
  return membership?.user ?? null;
}

export interface SubscriptionJobRun {
  reminders: number;
  trialsEnded: number;
  periodsEnded: number;
  gracesEnded: number;
  renewalReminders: number;
}

const BATCH = 200;
const REMINDER_DAYS = [3, 1] as const;
const RENEWAL_NOTICE_DAYS = 7;

/**
 * The trial and subscription clock, run by the scheduled job. Every step is
 * guarded twice: the status change is a conditional update, so two runs at
 * once cannot both make it, and every email and notice has a fixed dedupe
 * key, so a retried run never sends anything twice.
 */
export async function runSubscriptionJobs(
  db: PrismaClient,
  {
    appUrl,
    now = new Date(),
    tenantIds,
  }: { appUrl: string; now?: Date; /** Limit the run to these schools. */ tenantIds?: string[] },
): Promise<SubscriptionJobRun> {
  const only = tenantIds ? { tenantId: { in: tenantIds } } : {};
  const run: SubscriptionJobRun = {
    reminders: 0,
    trialsEnded: 0,
    periodsEnded: 0,
    gracesEnded: 0,
    renewalReminders: 0,
  };
  const graceDays = await graceDaysSetting(db);
  const billingUrl = (slug: string) => `${appUrl}/${slug}/billing`;

  // 1. Trial reminders, three days and one day before the end.
  const endingSoon = await db.subscription.findMany({
    where: {
      ...only,
      status: 'trialing',
      trialEndAt: { gt: now, lte: new Date(now.getTime() + REMINDER_DAYS[0] * DAY_MS) },
    },
    include: { tenant: true },
    take: BATCH,
  });
  for (const sub of endingSoon) {
    const left = (sub.trialEndAt!.getTime() - now.getTime()) / DAY_MS;
    const stage = REMINDER_DAYS.filter((d) => left <= d).at(-1)!;
    const owner = await schoolOwner(db, sub.tenantId);
    if (!owner) continue;
    const key = `trial-reminder-${stage}d:${sub.id}`;
    const daysToGo = Math.max(1, Math.ceil(left));
    const endsOn = formatDate(sub.trialEndAt!, sub.tenant.timezone);
    const added = await queueEmail(db, {
      dedupeKey: key,
      template: 'trial_reminder',
      to: owner.email,
      tenantId: sub.tenantId,
      data: {
        name: owner.name,
        schoolName: sub.tenant.displayName,
        daysLeft: daysToGo,
        trialEndsAt: endsOn,
        billingUrl: billingUrl(sub.tenant.slug),
      },
    });
    await notify(db, {
      userId: owner.id,
      tenantId: sub.tenantId,
      dedupeKey: key,
      type: 'trial.reminder',
      title: `Your free trial ends in ${daysToGo} day${daysToGo === 1 ? '' : 's'}`,
      body: `Choose a plan before ${endsOn} to keep full access. Your data stays safe either way.`,
      link: `/${sub.tenant.slug}/billing`,
    });
    if (added) run.reminders += 1;
  }

  // 2. Trials that have ended move to grace, or straight to expired.
  const trialsOver = await db.subscription.findMany({
    where: {
      ...only,
      status: 'trialing',
      trialEndAt: { lte: now },
    },
    include: { tenant: true },
    take: BATCH,
  });
  for (const sub of trialsOver) {
    const ended = await endPeriod(db, sub, 'trial', graceDays, now, billingUrl(sub.tenant.slug));
    if (ended) run.trialsEnded += 1;
  }

  // 3. Paid periods that have ended without a renewal.
  const periodsOver = await db.subscription.findMany({
    where: {
      ...only,
      status: 'active',
      currentPeriodEnd: { lte: now },
    },
    include: { tenant: true },
    take: BATCH,
  });
  for (const sub of periodsOver) {
    const ended = await endPeriod(db, sub, 'paid', graceDays, now, billingUrl(sub.tenant.slug));
    if (ended) run.periodsEnded += 1;
  }

  // 4. Grace periods that have run out.
  const gracesOver = await db.subscription.findMany({
    where: {
      ...only,
      status: { in: ['grace', 'past_due'] },
      graceEndAt: { lte: now },
    },
    include: { tenant: true },
    take: BATCH,
  });
  for (const sub of gracesOver) {
    const moved = await db.subscription.updateMany({
      where: { id: sub.id, status: sub.status, graceEndAt: sub.graceEndAt },
      data: { status: 'expired', openTenantId: null },
    });
    if (moved.count === 0) continue;
    const key = `grace-ended:${sub.id}:${sub.graceEndAt!.toISOString()}`;
    await recordEvent(db, sub, 'grace.ended', key, { graceEndAt: sub.graceEndAt });
    const wasTrial = sub.currentPeriodEnd === null;
    await tellOwner(db, sub, key, wasTrial ? 'trial_expired' : 'subscription_expired', {
      billingUrl: billingUrl(sub.tenant.slug),
    });
    run.gracesEnded += 1;
  }

  // 5. Renewal reminders a week before a paid period ends.
  const renewingSoon = await db.subscription.findMany({
    where: {
      ...only,
      status: 'active',
      currentPeriodEnd: { gt: now, lte: new Date(now.getTime() + RENEWAL_NOTICE_DAYS * DAY_MS) },
    },
    include: { tenant: true },
    take: BATCH,
  });
  for (const sub of renewingSoon) {
    const key = `renewal-reminder:${sub.id}:${sub.currentPeriodEnd!.toISOString()}`;
    const added = await tellOwner(db, sub, key, 'renewal_reminder', {
      billingUrl: billingUrl(sub.tenant.slug),
      renewsAt: formatDate(sub.currentPeriodEnd!, sub.tenant.timezone),
    });
    if (added) run.renewalReminders += 1;
  }

  return run;
}

type SubWithTenant = Subscription & {
  tenant: { slug: string; displayName: string; timezone: string };
};

async function endPeriod(
  db: PrismaClient,
  sub: SubWithTenant,
  kind: 'trial' | 'paid',
  graceDays: number,
  now: Date,
  billingUrl: string,
): Promise<boolean> {
  const end = kind === 'trial' ? sub.trialEndAt! : sub.currentPeriodEnd!;
  const graceEndAt = graceDays > 0 ? new Date(end.getTime() + graceDays * DAY_MS) : null;
  const intoGrace = graceEndAt !== null && graceEndAt > now;
  const moved = await db.subscription.updateMany({
    where: {
      id: sub.id,
      status: kind === 'trial' ? 'trialing' : 'active',
      ...(kind === 'trial' ? { trialEndAt: end } : { currentPeriodEnd: end }),
    },
    data: {
      status: intoGrace ? 'grace' : 'expired',
      // An expired subscription no longer holds the school's one open slot.
      openTenantId: intoGrace ? sub.tenantId : null,
      graceEndAt: intoGrace ? graceEndAt : null,
      ...(kind === 'trial' ? { trialStatus: 'expired' as const } : {}),
    },
  });
  if (moved.count === 0) return false;

  const key =
    kind === 'trial' ? `trial-expired:${sub.id}` : `period-ended:${sub.id}:${end.toISOString()}`;
  await recordEvent(db, sub, kind === 'trial' ? 'trial.expired' : 'period.ended', key, {
    endedAt: end,
    graceEndAt: intoGrace ? graceEndAt : null,
  });
  if (intoGrace) {
    await tellOwner(db, sub, key, 'grace_started', {
      billingUrl,
      graceEndsAt: formatDate(graceEndAt, sub.tenant.timezone),
      what: kind === 'trial' ? 'free trial' : 'subscription',
    });
  } else {
    await tellOwner(db, sub, key, kind === 'trial' ? 'trial_expired' : 'subscription_expired', {
      billingUrl,
    });
  }
  return true;
}

async function recordEvent(
  db: PrismaClient,
  sub: Subscription,
  eventType: string,
  idempotencyKey: string,
  data: Record<string, unknown>,
) {
  await db.subscriptionEvent.upsert({
    where: { idempotencyKey },
    create: {
      tenantId: sub.tenantId,
      subscriptionId: sub.id,
      eventType,
      eventData: JSON.parse(JSON.stringify(data)) as Prisma.InputJsonValue,
      idempotencyKey,
    },
    update: {},
  });
}

const NOTICE_TITLES = {
  trial_expired: 'Your free trial has ended',
  subscription_expired: 'Your subscription has ended',
  grace_started: 'Your grace period has started',
  renewal_reminder: 'Your subscription renews soon',
} as const;

async function tellOwner(
  db: PrismaClient,
  sub: SubWithTenant,
  key: string,
  template: keyof typeof NOTICE_TITLES,
  data: Record<string, string>,
): Promise<boolean> {
  const owner = await schoolOwner(db, sub.tenantId);
  if (!owner) return false;
  const added = await queueEmail(db, {
    dedupeKey: key,
    template,
    to: owner.email,
    tenantId: sub.tenantId,
    data: { name: owner.name, schoolName: sub.tenant.displayName, ...data },
  });
  await notify(db, {
    userId: owner.id,
    tenantId: sub.tenantId,
    dedupeKey: key,
    type: `subscription.${template}`,
    title: NOTICE_TITLES[template],
    body:
      template === 'grace_started'
        ? `You keep full access until ${data['graceEndsAt']}. Choose a plan to keep it after that.`
        : template === 'renewal_reminder'
          ? `Your current period runs until ${data['renewsAt']}.`
          : 'Your data is kept safe. Choose a plan on the billing page to restore full access.',
    link: `/${sub.tenant.slug}/billing`,
  });
  return added;
}
