import { afterAll, describe, expect, it } from 'vitest';
import { DEFAULT_PLANS, PERMISSION_KEYS, RESERVED_SLUGS } from '@trafiloop/shared';
import { createPrismaClient } from './client.js';
import { seed } from './seed.js';

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('seed', () => {
  const prisma = url ? createPrismaClient({ url }) : undefined;

  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it('can run twice without duplicating anything', async () => {
    await seed();
    await seed();

    expect(await prisma!.permission.count()).toBe(PERMISSION_KEYS.length);
    expect(
      await prisma!.subscriptionPlan.count({
        where: { code: { in: DEFAULT_PLANS.map((p) => p.code) } },
      }),
    ).toBe(DEFAULT_PLANS.length);
    const reserved = await prisma!.reservedSlug.count({
      where: { name: { in: [...RESERVED_SLUGS] } },
    });
    expect(reserved).toBe(RESERVED_SLUGS.length);

    const trialDays = await prisma!.platformSetting.findUnique({
      where: { key: 'trial.duration_days' },
    });
    expect(trialDays?.value).toBe(7);
  });

  it('creates no schools and no users', async () => {
    const before = await Promise.all([prisma!.tenant.count(), prisma!.user.count()]);
    await seed();
    const after = await Promise.all([prisma!.tenant.count(), prisma!.user.count()]);
    expect(after).toEqual(before);
  });
});
