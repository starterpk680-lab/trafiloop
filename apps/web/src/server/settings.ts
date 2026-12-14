import type { Prisma, PrismaClient } from '@trafiloop/db';
import { PLATFORM_SETTING_DEFAULTS, type PlatformSettingKey } from '@trafiloop/shared';

type Db = PrismaClient | Prisma.TransactionClient;
type SettingValue<K extends PlatformSettingKey> = (typeof PLATFORM_SETTING_DEFAULTS)[K]['value'];

/** Reads a platform setting, falling back to its default. */
export async function getSetting<K extends PlatformSettingKey>(
  db: Db,
  key: K,
): Promise<
  SettingValue<K> extends boolean
    ? boolean
    : SettingValue<K> extends number
      ? number
      : SettingValue<K>
> {
  const row = await db.platformSetting.findUnique({ where: { key } });
  const fallback = PLATFORM_SETTING_DEFAULTS[key].value;
  const value = row?.value ?? fallback;
  return (typeof value === typeof fallback ? value : fallback) as never;
}

export async function getSettings(db: Db) {
  const rows = await db.platformSetting.findMany();
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(
    Object.entries(PLATFORM_SETTING_DEFAULTS).map(([key, def]) => {
      const value = stored.get(key);
      return [key, typeof value === typeof def.value ? value : def.value];
    }),
  ) as { [K in PlatformSettingKey]: SettingValue<K> extends boolean ? boolean : number };
}
