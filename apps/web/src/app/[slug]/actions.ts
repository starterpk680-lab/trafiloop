'use server';

import { checkSlug } from '@trafiloop/shared';
import { redirect } from 'next/navigation';
import type { FormState } from '@/components/auth-form';
import {
  clearSessionCookie,
  readCookie,
  requestContext,
  SCHOOL_COOKIE,
  setSessionCookie,
} from '@/server/auth/cookies';
import { revokeSession, SCHOOL_SESSION_DAYS } from '@/server/auth/sessions';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import { RateLimiter } from '@/server/rate-limit';
import {
  requestPasswordReset,
  SCHOOL_LOGIN_MESSAGES,
  signInToSchool,
} from '@/server/services/school-auth';

const loginLimiter = new RateLimiter(10, 15 * 60_000);
const resetLimiter = new RateLimiter(5, 3_600_000);

function slugOf(raw: unknown): string {
  const check = checkSlug(String(raw ?? ''));
  if (!check.ok) redirect('/login');
  return check.slug;
}

export async function schoolLogin(_: FormState, form: FormData): Promise<FormState> {
  const slug = slugOf(form.get('slug'));
  const context = await requestContext();
  if (!loginLimiter.take(context.ip))
    return { error: 'Too many attempts from your network. Wait 15 minutes.' };
  const result = await signInToSchool(
    db(),
    {
      slug,
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
      host: context.host,
    },
    context,
  );
  if (!result.ok) return { error: SCHOOL_LOGIN_MESSAGES[result.problem] };
  await setSessionCookie(
    SCHOOL_COOKIE,
    `/${result.slug}`,
    result.token,
    SCHOOL_SESSION_DAYS * 86_400,
  );
  redirect(`/${result.slug}/dashboard`);
}

export async function schoolLogout(form: FormData): Promise<void> {
  const slug = slugOf(form.get('slug'));
  await revokeSession(db(), await readCookie(SCHOOL_COOKIE));
  await clearSessionCookie(SCHOOL_COOKIE, `/${slug}`);
  redirect(`/${slug}/login?signed_out=1`);
}

export async function schoolForgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const slug = slugOf(form.get('slug'));
  const context = await requestContext();
  const email = String(form.get('email') ?? '').trim();
  if (!email.includes('@')) return { error: 'Enter the email address you sign in with.' };
  if (resetLimiter.take(context.ip) && resetLimiter.take(`email:${email.toLowerCase()}`)) {
    await requestPasswordReset(db(), { email, slug }, { appUrl: appUrl() });
  }
  return {
    success:
      'If this email has an account, a reset link is on its way. It works for one hour. Check your spam folder if it does not arrive in a few minutes.',
  };
}
