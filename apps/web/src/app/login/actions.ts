'use server';

import { checkSlug } from '@trafiloop/shared';
import { redirect } from 'next/navigation';
import type { FormState } from '@/components/auth-form';
import { requestContext } from '@/server/auth/cookies';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import { RateLimiter } from '@/server/rate-limit';
import { findSchoolBySlug } from '@/server/schools';
import { sendWorkspaceLinks } from '@/server/services/school-auth';

const findLimiter = new RateLimiter(30, 15 * 60_000);
const linksLimiter = new RateLimiter(5, 3_600_000);

/** Takes "green-valley", "/green-valley" or a full address and opens that school's sign-in. */
export async function findWorkspace(_: FormState, form: FormData): Promise<FormState> {
  const context = await requestContext();
  if (!findLimiter.take(context.ip)) return { error: 'Too many tries. Wait a few minutes.' };
  const raw = String(form.get('workspace') ?? '').trim();
  let candidate = raw;
  try {
    if (/^https?:\/\//i.test(raw)) candidate = new URL(raw).pathname;
  } catch {
    // Not an address; treat it as a slug.
  }
  candidate = candidate.replace(/^\/+/, '').split('/')[0] ?? '';
  const check = checkSlug(candidate);
  const school = check.ok ? await findSchoolBySlug(check.slug) : null;
  if (!school) {
    return {
      error:
        'We could not find a workspace at that address. Check the spelling, or have the links emailed to you below.',
    };
  }
  redirect(`/${school.slug}/login`);
}

export async function emailWorkspaceLinks(_: FormState, form: FormData): Promise<FormState> {
  const context = await requestContext();
  const email = String(form.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Enter the email address you sign in with.' };
  if (linksLimiter.take(context.ip)) {
    await sendWorkspaceLinks(db(), email, { appUrl: appUrl() });
  }
  return {
    success:
      'If this email belongs to staff at an approved institute, we have sent the sign-in addresses to it.',
  };
}
