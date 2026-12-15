import 'server-only';
import { databaseUrlFromEnv, hostFromSiteUrl } from '@trafiloop/shared';
import { z } from 'zod';

/**
 * Every setting the server reads from the environment. On Hostinger these are
 * set under Environment Variables for the web app; locally they come from .env.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url({ protocol: /^(mysql|mariadb)$/ }),
  /** The platform's base domain, e.g. trafiloop.org. */
  APP_BASE_DOMAIN: z.preprocess(
    (v) =>
      typeof v === 'string'
        ? v
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, '')
            .replace(/\/+$/, '')
        : v,
    z
      .string()
      .min(1)
      .regex(/^[a-z0-9.-]+(:[0-9]+)?$/, 'a host name such as trafiloop.org'),
  ),
  /** Full public address, when it is not https://<APP_BASE_DOMAIN> (local work). */
  APP_URL: z.url().optional(),
  /**
   * Long random secret (at least 32 characters). Encrypts two-step sign-in
   * secrets. Changing it signs every Super Admin out of two-step sign-in.
   */
  APP_SECRET: z.string().min(32, 'at least 32 characters'),
  /** Protects /api/cron. Without it the cron route refuses every call. */
  CRON_SECRET: z.string().min(24, 'at least 24 characters').optional(),
  /** One-time token for /admin/setup, which creates the first Super Admin. */
  ADMIN_SETUP_TOKEN: z.string().min(24, 'at least 24 characters').optional(),
  /** Outgoing mail. Without SMTP_HOST, emails wait in the outbox unsent. */
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  /** Address shown to schools for help. */
  SUPPORT_EMAIL: z.email().optional(),
  /** Cloudflare Turnstile. Without the secret, the CAPTCHA check is skipped. */
  TURNSTILE_SITE_KEY: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  /** Stripe, when used. Without both, Stripe is not offered. */
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  /** Bank details shown for bank transfer payments. Without it, bank transfer is not offered. */
  BANK_TRANSFER_INSTRUCTIONS: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  // Accept the MYSQL_* parts and NEXT_PUBLIC_SITE_URL that hosting panels and
  // older setups often use, so the same values need not be typed twice.
  const result = envSchema.safeParse({
    ...source,
    DATABASE_URL: databaseUrlFromEnv(source),
    APP_BASE_DOMAIN: source['APP_BASE_DOMAIN']?.trim()
      ? source['APP_BASE_DOMAIN']
      : hostFromSiteUrl(source['NEXT_PUBLIC_SITE_URL'] ?? source['APP_URL']),
  });
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new EnvError(
      `Invalid environment configuration:\n${problems}`,
      [...new Set(result.error.issues.map((issue) => String(issue.path[0] ?? '')))].filter(Boolean),
    );
  }
  return result.data;
}

/** Thrown when settings are missing or wrong. `names` lists the variables, never their values. */
export class EnvError extends Error {
  constructor(
    message: string,
    readonly names: string[],
  ) {
    super(message);
    this.name = 'EnvError';
  }
}

/** Names of the settings that are missing or invalid, or an empty list when all are fine. */
export function envProblems(): string[] {
  try {
    env();
    return [];
  } catch (error) {
    if (error instanceof EnvError) return error.names;
    throw error;
  }
}

let cached: Env | undefined;

/** The public address of the platform, without a trailing slash. */
export function appUrl(): string {
  const e = env();
  return (e.APP_URL ?? `https://${e.APP_BASE_DOMAIN}`).replace(/\/+$/, '');
}

/** Reads and checks the environment once, on first use at request time. */
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
