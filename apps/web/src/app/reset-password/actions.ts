'use server';

import { checkSlug } from '@trafiloop/shared';
import { redirect } from 'next/navigation';
import type { FormState } from '@/components/auth-form';
import { requestContext } from '@/server/auth/cookies';
import { db } from '@/server/db';
import { RateLimiter } from '@/server/rate-limit';
import { ResetError, resetPassword } from '@/server/services/school-auth';

const limiter = new RateLimiter(10, 15 * 60_000);

export async function choosePassword(_: FormState, form: FormData): Promise<FormState> {
  const context = await requestContext();
  if (!limiter.take(context.ip)) return { error: 'Too many tries. Wait 15 minutes.' };
  const password = String(form.get('password') ?? '');
  if (password !== String(form.get('confirm') ?? '')) {
    return { error: 'The two passwords do not match.' };
  }
  try {
    await resetPassword(db(), String(form.get('token') ?? ''), password, context);
  } catch (error) {
    if (error instanceof ResetError) {
      return {
        error:
          error.problem === 'weak_password'
            ? 'Use at least 10 characters, with letters and at least one digit.'
            : 'This reset link has expired or was already used. Ask for a new one.',
      };
    }
    throw error;
  }
  const school = checkSlug(String(form.get('school') ?? ''));
  redirect(school.ok ? `/${school.slug}/login?reset=done` : '/login?reset=done');
}
