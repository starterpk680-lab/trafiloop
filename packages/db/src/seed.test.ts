import { afterAll, describe, expect, it } from 'vitest';
import { DEFAULT_BLOCKED_SUBDOMAINS, DEFAULT_PLANS, PERMISSION_KEYS } from '@trafiloop/shared';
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
    const blocked = await prisma!.subdomainBlocklist.count({
      where: { name: { in: [...DEFAULT_BLOCKED_SUBDOMAINS] } },
    });
    expect(blocked).toBe(DEFAULT_BLOCKED_SUBDOMAINS.length);

    const trialDays = await prisma!.platformSetting.findUnique({
      where: { key: 'trial.duration_days' },
    });
    expect(trialDays?.value).toBe(7);
  });

  it('creates no schools and no users', async () => {
    expect(await prisma!.tenant.count()).toBe(0);
    expect(await prisma!.user.count()).toBe(0);
  });
});
