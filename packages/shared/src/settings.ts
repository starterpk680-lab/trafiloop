/**
 * Hosting panels often give the database as separate MYSQL_* variables
 * rather than one DATABASE_URL. This builds the address from those parts
 * when DATABASE_URL is not set, encoding the password so characters such
 * as @ or # in it cannot break the address.
 */
export function databaseUrlFromEnv(env: Record<string, string | undefined>): string | undefined {
  const direct = env['DATABASE_URL']?.trim();
  if (direct) return direct;
  const host = env['MYSQL_HOST']?.trim();
  const user = env['MYSQL_USER']?.trim();
  const database = env['MYSQL_DATABASE']?.trim();
  if (!host || !user || !database) return undefined;
  const password = env['MYSQL_PASSWORD'] ?? '';
  const port = env['MYSQL_PORT']?.trim();
  const hostPart = host.includes(':') || !port ? host : `${host}:${port}`;
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}`
    : encodeURIComponent(user);
  return `mysql://${auth}@${hostPart}/${encodeURIComponent(database)}`;
}

/** The host name from a site address such as https://trafiloop.org/, if it has one. */
export function hostFromSiteUrl(value: string | undefined): string | undefined {
  const v = value?.trim();
  if (!v) return undefined;
  const host = v
    .replace(/^https?:\/\//i, '')
    .split(/[/?#]/)[0]!
    .replace(/^.*@/, '')
    .toLowerCase();
  return host || undefined;
}
