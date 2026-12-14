import { checkSlugAvailability } from '@trafiloop/db';
import { SLUG_PROBLEM_MESSAGES, suggestSlugs } from '@trafiloop/shared';
import { db } from '@/server/db';
import { clientAddress, RateLimiter } from '@/server/rate-limit';

export const dynamic = 'force-dynamic';

const limiter = new RateLimiter(30, 60_000);
const noStore = { 'cache-control': 'no-store' };

/**
 * GET /api/slugs/availability?slug=green-valley&name=Green+Valley+School&city=Lahore
 *
 * Tells the registration form whether a school address is free. When it is
 * not, and the school's name is given, up to three free alternatives come
 * back. The answer is advice: the slug is only held once registration
 * succeeds.
 */
export async function GET(request: Request): Promise<Response> {
  if (!limiter.take(clientAddress(request.headers))) {
    return Response.json(
      { error: 'Too many checks. Please wait a minute and try again.' },
      { status: 429, headers: { ...noStore, 'retry-after': '60' } },
    );
  }

  const params = new URL(request.url).searchParams;
  const slug = params.get('slug') ?? '';
  const name = (params.get('name') ?? '').slice(0, 200);
  const city = (params.get('city') ?? '').slice(0, 120);
  if (!slug && !name) {
    return Response.json(
      { error: 'Give a slug or a school name.' },
      { status: 400, headers: noStore },
    );
  }

  const result = slug
    ? await checkSlugAvailability(db(), slug.slice(0, 100))
    : ({ available: false, reason: 'too_short' } as const);

  let suggestions: string[] = [];
  if (!result.available && name) {
    const candidates = suggestSlugs(name, city, 10);
    const checks = await Promise.all(candidates.map((c) => checkSlugAvailability(db(), c)));
    suggestions = checks.flatMap((c) => (c.available ? [c.slug] : [])).slice(0, 3);
  }

  return Response.json(
    result.available
      ? { slug: result.slug, available: true }
      : {
          available: false,
          reason: result.reason,
          message:
            result.reason === 'taken'
              ? 'Another school already uses this address.'
              : SLUG_PROBLEM_MESSAGES[result.reason],
          suggestions,
        },
    { headers: noStore },
  );
}
