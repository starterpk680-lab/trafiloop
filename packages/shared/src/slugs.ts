/**
 * School addresses. Every school is reached at <domain>/<slug>, so moving the
 * platform to another domain changes no school's address.
 */

export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 30;

/**
 * Slugs no school can take: the platform's own pages and names that would
 * mislead. Super Admins can add more in the reserved_slugs table.
 */
export const RESERVED_SLUGS = [
  // The platform's own pages and routes.
  'about',
  'account',
  'accounts',
  'admin',
  'api',
  'app',
  'assets',
  'auth',
  'billing',
  'blog',
  'careers',
  'cdn',
  'contact',
  'dashboard',
  'docs',
  'faq',
  'features',
  'files',
  'forgot-password',
  'help',
  'legal',
  'login',
  'logout',
  'media',
  'news',
  'onboarding',
  'pricing',
  'privacy',
  'register',
  'reset-password',
  'schools',
  'signin',
  'signup',
  'sitemap',
  'static',
  'status',
  'storage',
  'super-admin',
  'superadmin',
  'support',
  'terms',
  'verify',
  'verify-email',
  // Names that would look like they belong to the platform.
  'beta',
  'demo',
  'dev',
  'internal',
  'invoice',
  'invoices',
  'mail',
  'pay',
  'payments',
  'platform',
  'root',
  'security',
  'staging',
  'system',
  'test',
  'trafiloop',
  'webhook',
  'webhooks',
  'www',
] as const;

const RESERVED = new Set<string>(RESERVED_SLUGS);

export type SlugProblem =
  | 'too_short'
  | 'too_long'
  | 'invalid_characters'
  | 'hyphen_at_edge'
  | 'double_hyphen'
  | 'all_digits'
  | 'reserved';

export type SlugCheck = { ok: true; slug: string } | { ok: false; problem: SlugProblem };

/** Plain-language messages for each problem, for forms and the API. */
export const SLUG_PROBLEM_MESSAGES: Record<SlugProblem, string> = {
  too_short: `Use at least ${SLUG_MIN_LENGTH} characters.`,
  too_long: `Use at most ${SLUG_MAX_LENGTH} characters.`,
  invalid_characters: 'Use only letters a to z, digits and hyphens.',
  hyphen_at_edge: 'Start and end with a letter or digit.',
  double_hyphen: 'Use one hyphen at a time.',
  all_digits: 'Include at least one letter.',
  reserved: 'This address is reserved. Please choose another.',
};

/**
 * Checks a slug someone typed. Letter case and surrounding spaces are
 * ignored, so "Green-Valley " is checked as "green-valley".
 */
export function checkSlug(input: string, extraReserved: Iterable<string> = []): SlugCheck {
  const slug = input.trim().toLowerCase();
  if (slug.length < SLUG_MIN_LENGTH) return { ok: false, problem: 'too_short' };
  if (slug.length > SLUG_MAX_LENGTH) return { ok: false, problem: 'too_long' };
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, problem: 'invalid_characters' };
  if (slug.startsWith('-') || slug.endsWith('-')) return { ok: false, problem: 'hyphen_at_edge' };
  if (slug.includes('--')) return { ok: false, problem: 'double_hyphen' };
  if (/^[0-9]+$/.test(slug)) return { ok: false, problem: 'all_digits' };
  if (RESERVED.has(slug) || new Set(extraReserved).has(slug)) {
    return { ok: false, problem: 'reserved' };
  }
  return { ok: true, slug };
}

/**
 * Turns any text, such as a school's name, into slug form: accents removed,
 * lowercase, other characters turned into single hyphens, cut to the
 * maximum length. The result may still fail checkSlug (for example when it
 * is too short or reserved).
 */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fitLength(slug);
}

/** Cuts a slug to the maximum length, at a hyphen where one is close enough. */
function fitLength(slug: string): string {
  if (slug.length <= SLUG_MAX_LENGTH) return slug;
  const cut = slug.slice(0, SLUG_MAX_LENGTH + 1);
  const lastHyphen = cut.lastIndexOf('-');
  if (lastHyphen >= SLUG_MIN_LENGTH) return cut.slice(0, lastHyphen);
  return slug.slice(0, SLUG_MAX_LENGTH).replace(/-+$/, '');
}

/** Words that make a slug longer without telling schools apart. */
const FILLER_WORDS = new Set([
  'the',
  'of',
  'and',
  'school',
  'schools',
  'academy',
  'college',
  'institute',
  'centre',
  'center',
  'coaching',
  'system',
  'high',
  'public',
  'international',
]);

/**
 * Suggests slugs for a school, best first, all of which pass checkSlug.
 * It does not check which are taken: the caller does that against the
 * database.
 */
export function suggestSlugs(schoolName: string, city = '', count = 5): string[] {
  const words = slugify(schoolName).split('-').filter(Boolean);
  const core = words.filter((word) => !FILLER_WORDS.has(word));
  const cityPart = slugify(city);
  const initials = words.map((word) => word[0]).join('');

  const candidates = [
    words.join('-'),
    core.join('-'),
    core.join(''),
    cityPart && `${core.join('-') || words.join('-')}-${cityPart}`,
    cityPart && `${initials}-${cityPart}`,
    initials.length >= SLUG_MIN_LENGTH ? initials : '',
  ];
  const base = core.join('-') || words.join('-');
  for (let n = 1; n <= 99; n += 1) candidates.push(`${base}-${n}`);

  const seen = new Set<string>();
  const results: string[] = [];
  for (const candidate of candidates) {
    if (!candidate) continue;
    const check = checkSlug(fitLength(candidate));
    if (!check.ok || seen.has(check.slug)) continue;
    seen.add(check.slug);
    results.push(check.slug);
    if (results.length === count) break;
  }
  return results;
}
