import 'server-only';
import { z } from 'zod';

/**
 * Every setting the server reads from the environment. On Hostinger these are
 * set under Environment Variables for the web app; locally they come from .env.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url({ protocol: /^(mysql|mariadb)$/ }),
  /** The platform's base domain, e.g. trafiloop.org. */
  APP_BASE_DOMAIN: z
    .string()
    .min(1)
    .regex(/^[a-z0-9.-]+$/, 'lowercase host name without scheme or port'),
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

/** Reads and checks the environment once, on first use at request time. */
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
