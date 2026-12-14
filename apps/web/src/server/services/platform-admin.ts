import { Prisma, type PrismaClient } from '@trafiloop/db';
import { PLATFORM_SETTING_DEFAULTS, type PlatformSettingKey } from '@trafiloop/shared';
import { z } from 'zod';
import { audit, type RequestContext } from '../messages';

type Options = RequestContext & { adminId: string };

const settingRules: Record<PlatformSettingKey, z.ZodType<number | boolean>> = {
  'trial.duration_days': z.coerce.number().int().min(1).max(365),
  'trial.grace_enabled': z.preprocess((v) => v === true || v === 'true' || v === 'on', z.boolean()),
  'trial.grace_days': z.coerce.number().int().min(0).max(90),
  'registration.verification_hours': z.coerce.number().int().min(1).max(720),
  'registration.rejected_hold_days': z.coerce.number().int().min(0).max(365),
};

/** Saves platform settings that differ from what is stored, with an audit entry for each. */
export async function updateSettings(
  db: PrismaClient,
  input: Partial<Record<PlatformSettingKey, unknown>>,
  options: Options,
): Promise<{ changed: PlatformSettingKey[]; errors: Partial<Record<PlatformSettingKey, string>> }> {
  const changed: PlatformSettingKey[] = [];
  const errors: Partial<Record<PlatformSettingKey, string>> = {};
  for (const key of Object.keys(PLATFORM_SETTING_DEFAULTS) as PlatformSettingKey[]) {
    if (!(key in input)) continue;
    const parsed = settingRules[key].safeParse(input[key]);
    if (!parsed.success) {
      errors[key] = 'Not a valid value';
      continue;
    }
    const before = await db.platformSetting.findUnique({ where: { key } });
    const beforeValue = before?.value ?? PLATFORM_SETTING_DEFAULTS[key].value;
    if (beforeValue === parsed.data) continue;
    await db.platformSetting.upsert({
      where: { key },
      create: {
        key,
        value: parsed.data,
        description: PLATFORM_SETTING_DEFAULTS[key].description,
        updatedById: options.adminId,
      },
      update: { value: parsed.data, updatedById: options.adminId },
    });
    await audit(
      db,
      {
        actorUserId: options.adminId,
        action: 'setting.changed',
        entityType: 'platform_setting',
        entityId: key,
        before: beforeValue,
        after: parsed.data,
      },
      options,
    );
    changed.push(key);
  }
  return { changed, errors };
}

const limit = z
  .union([z.literal(''), z.coerce.number().int().min(0).max(10_000_000)])
  .transform((v) => (v === '' ? null : v));

export const planUpdateSchema = z.object({
  planId: z.string().length(36),
  name: z.string().trim().min(1).max(80),
  description: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => v || null),
  trialDurationDays: limit,
  studentLimit: limit,
  staffLimit: limit,
  campusLimit: limit,
  storageLimitMb: limit,
  isActive: z.preprocess((v) => v === 'on' || v === 'true' || v === true, z.boolean()),
});

/** Updates a plan's name, limits and trial length. Empty limits mean unlimited. */
export async function updatePlan(
  db: PrismaClient,
  input: z.input<typeof planUpdateSchema>,
  options: Options,
) {
  const data = planUpdateSchema.parse(input);
  const before = await db.subscriptionPlan.findUniqueOrThrow({ where: { id: data.planId } });
  const { planId, ...fields } = data;
  const after = await db.subscriptionPlan.update({ where: { id: planId }, data: fields });
  await audit(
    db,
    {
      actorUserId: options.adminId,
      action: 'plan.updated',
      entityType: 'subscription_plan',
      entityId: planId,
      before,
      after,
    },
    options,
  );
  return after;
}

export const priceSchema = z.object({
  planId: z.string().length(36),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code'),
  interval: z.enum(['monthly', 'yearly']),
  amount: z.coerce.number().min(0).max(100_000_000),
});

/**
 * Sets the price of a plan in one currency and billing period. Amounts are
 * typed in major units (rupees, dollars) and stored in minor units. A price
 * of 0 switches that price off.
 */
export async function setPlanPrice(
  db: PrismaClient,
  input: z.input<typeof priceSchema>,
  options: Options,
) {
  const data = priceSchema.parse(input);
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency: data.currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  const amountMinor = BigInt(Math.round(data.amount * 10 ** digits));
  const key = {
    planId_currency_interval: {
      planId: data.planId,
      currency: data.currency,
      interval: data.interval,
    },
  };
  const before = await db.planPrice.findUnique({ where: key });
  const after = await db.planPrice.upsert({
    where: key,
    create: {
      planId: data.planId,
      currency: data.currency,
      interval: data.interval,
      amountMinor,
      isActive: amountMinor > 0n,
    },
    update: { amountMinor, isActive: amountMinor > 0n },
  });
  await audit(
    db,
    {
      actorUserId: options.adminId,
      action: 'plan.price_set',
      entityType: 'plan_price',
      entityId: after.id,
      before,
      after,
    },
    options,
  );
  return after;
}

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}
