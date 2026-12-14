import {
  DEFAULT_BLOCKED_SUBDOMAINS,
  DEFAULT_PLANS,
  PERMISSIONS,
  PLATFORM_SETTING_DEFAULTS,
} from '@trafiloop/shared';
import { createPrismaClient } from './client.js';

/**
 * Seeds platform-level reference data. Safe to run any number of times:
 * existing rows are left as they are, so Super Admin changes are kept.
 * It creates no schools and no users.
 */
export async function seed(): Promise<void> {
  const prisma = createPrismaClient();
  try {
    for (const [key, description] of Object.entries(PERMISSIONS)) {
      await prisma.permission.upsert({
        where: { key },
        create: { key, description },
        update: { description },
      });
    }

    for (const name of DEFAULT_BLOCKED_SUBDOMAINS) {
      await prisma.subdomainBlocklist.upsert({
        where: { name },
        create: { name, category: 'platform' },
        update: {},
      });
    }

    for (const plan of DEFAULT_PLANS) {
      await prisma.subscriptionPlan.upsert({
        where: { code: plan.code },
        create: { code: plan.code, name: plan.name, sortOrder: plan.sortOrder },
        update: {},
      });
    }

    for (const [key, setting] of Object.entries(PLATFORM_SETTING_DEFAULTS)) {
      await prisma.platformSetting.upsert({
        where: { key },
        create: { key, value: setting.value, description: setting.description },
        update: {},
      });
    }
  } finally {
    await prisma.$disconnect();
  }
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  seed()
    .then(() => console.warn('Seed complete'))
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
