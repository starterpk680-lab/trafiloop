import 'server-only';
import { z } from 'zod';

/**
 * Every setting the server reads from the environment. On Hostinger these are
 * set under Environment Variables for the web app; locally they come from .env.
 */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL: z.url({ protocol: /^(mysql|mariadb)$/ }),
    /** The platform's base domain, e.g. trafiloop.org. */
    APP_BASE_DOMAIN: z
      .string()
      .min(1)
      .regex(/^[a-z0-9.-]+(:[0-9]+)?$/, 'lowercase host name without scheme'),
    /** Full public address, when it is not https://<APP_BASE_DOMAIN> (local work). */
    APP_URL: z.url().optional(),
    /**
     * Long random secret (at least 32 characters). Encrypts two-step sign-in
     * secrets. Changing it signs every Super Admin out of two-step sign-in.
     */
    APP_SECRET: z.string().min(32, 'at least 32 characters'),
    /** Protects /api/cron. Required in production. */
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
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV === 'production' && !value.CRON_SECRET) {
      ctx.addIssue({ code: 'custom', path: ['CRON_SECRET'], message: 'required in production' });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${problems}`);
  }
  return result.data;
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
