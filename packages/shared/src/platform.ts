/** Platform setting keys and their defaults. Super Admins can change the values. */
export const PLATFORM_SETTING_DEFAULTS = {
  'trial.duration_days': {
    value: 7,
    description: 'Length of the free trial, counted from approval',
  },
  'trial.grace_enabled': { value: false, description: 'Whether expired trials get a grace period' },
  'trial.grace_days': { value: 3, description: 'Length of the grace period when it is on' },
  'registration.verification_hours': {
    value: 72,
    description: 'Hours an applicant has to verify their email before the application expires',
  },
  'registration.rejected_hold_days': {
    value: 30,
    description: 'Days a rejected applicant keeps their subdomain for a corrected application',
  },
} as const;

export type PlatformSettingKey = keyof typeof PLATFORM_SETTING_DEFAULTS;

/** Names no school can take. Super Admins can add more in the blocklist table. */
export const DEFAULT_BLOCKED_SUBDOMAINS = [
  'www',
  'admin',
  'api',
  'app',
  'mail',
  'support',
  'billing',
  'dashboard',
  'login',
  'register',
  'help',
  'docs',
  'status',
  'assets',
  'static',
  'cdn',
  'media',
  'files',
  'storage',
  'auth',
  'account',
  'accounts',
  'signup',
  'signin',
  'logout',
  'blog',
  'news',
  'smtp',
  'imap',
  'pop',
  'ftp',
  'webmail',
  'ns1',
  'ns2',
  'dev',
  'staging',
  'test',
  'demo',
  'beta',
  'internal',
  'root',
  'system',
  'security',
  'superadmin',
  'platform',
  'payments',
  'pay',
  'invoice',
  'invoices',
  'webhook',
  'webhooks',
  'socket',
  'ws',
  'trafiloop',
] as const;

/** The plans the spec names. Prices and limits are set by Super Admins, not seeded. */
export const DEFAULT_PLANS = [
  { code: 'starter', name: 'Starter', sortOrder: 1 },
  { code: 'professional', name: 'Professional', sortOrder: 2 },
  { code: 'enterprise', name: 'Enterprise', sortOrder: 3 },
  { code: 'custom', name: 'Custom', sortOrder: 4 },
] as const;

/** Plan whose limits apply during the trial, until the trial-plan question is settled. */
export const TRIAL_PLAN_CODE = 'professional';
