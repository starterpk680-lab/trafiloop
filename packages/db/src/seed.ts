import {
  DEFAULT_PLANS,
  DEFAULT_ROLE_TEMPLATES,
  PERMISSIONS,
  PLATFORM_SETTING_DEFAULTS,
  RESERVED_SLUGS,
} from '@trafiloop/shared';
import { createPrismaClient } from './client.js';

/**
 * Seeds platform-level reference data. Safe to run any number of times:
 * existing rows are left as they are, so Super Admin changes are kept.
 * It creates no schools and no users.
 */
export async function seed(url?: string): Promise<void> {
  const prisma = createPrismaClient(url ? { url } : {});
  try {
    for (const [key, description] of Object.entries(PERMISSIONS)) {
      await prisma.permission.upsert({
        where: { key },
        create: { key, description },
        update: { description },
      });
    }

    // Built-in roles always hold their default permissions, so schools made
    // before a permission existed get it too. Extra permissions are kept.
    const permissionIds = new Map(
      (await prisma.permission.findMany()).map((p) => [p.key, p.id] as const),
    );
    for (const template of DEFAULT_ROLE_TEMPLATES) {
      const roles = await prisma.role.findMany({
        where: { key: template.key, isSystem: true },
        select: { id: true },
      });
      const rows = roles.flatMap((role) =>
        template.permissions.flatMap((key) => {
          const permissionId = permissionIds.get(key);
          return permissionId ? [{ roleId: role.id, permissionId }] : [];
        }),
      );
      if (rows.length > 0) {
        await prisma.rolePermission.createMany({ data: rows, skipDuplicates: true });
      }
    }

    for (const name of RESERVED_SLUGS) {
      await prisma.reservedSlug.upsert({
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
