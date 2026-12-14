'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { adminSessionAnyStage } from '@/server/auth/admin';
import {
  ADMIN_COOKIE,
  clearSessionCookie,
  readCookie,
  requestContext,
  setSessionCookie,
} from '@/server/auth/cookies';
import { checkPassword, LOGIN_MESSAGES } from '@/server/auth/login';
import { ADMIN_SESSION_HOURS, createSession, revokeSession } from '@/server/auth/sessions';
import { safeEqual } from '@/server/crypto';
import { db } from '@/server/db';
import { env } from '@/server/env';
import { RateLimiter } from '@/server/rate-limit';
import { completeMfa, createFirstAdmin, SetupError } from '@/server/services/admin-auth';

const loginLimiter = new RateLimiter(10, 15 * 60_000);
export type FormState = { error?: string } | undefined;

export async function adminLogin(_: FormState, form: FormData): Promise<FormState> {
  const context = await requestContext();
  if (!loginLimiter.take(context.ip))
    return { error: 'Too many attempts from your network. Wait 15 minutes.' };
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  const result = await checkPassword(
    db(),
    { email, password, host: `${context.host}/admin` },
    context,
  );
  // School owners use their school's own sign-in page, so a non-admin gets the same answer as a wrong password.
  if (!result.ok || !result.user.isPlatformAdmin) {
    return { error: result.ok ? LOGIN_MESSAGES.invalid : LOGIN_MESSAGES[result.problem] };
  }
  const { token } = await createSession(
    db(),
    {
      userId: result.user.id,
      tenantId: null,
      host: context.host,
      lifetimeMs: ADMIN_SESSION_HOURS * 3_600_000,
    },
    context,
  );
  await setSessionCookie(ADMIN_COOKIE, '/admin', token, ADMIN_SESSION_HOURS * 3600);
  redirect('/admin/mfa');
}

export async function adminMfa(_: FormState, form: FormData): Promise<FormState> {
  const session = await adminSessionAnyStage();
  if (!session) redirect('/admin/login');
  const context = await requestContext();
  const outcome = await completeMfa(
    db(),
    session.id,
    session.user,
    String(form.get('code') ?? ''),
    env().APP_SECRET,
    context,
  );
  if (outcome === 'ended') {
    await clearSessionCookie(ADMIN_COOKIE, '/admin');
    return { error: 'Too many wrong codes. Sign in again.' };
  }
  if (outcome === 'wrong')
    return { error: 'That code is not right. Check your authenticator app and try again.' };
  redirect('/admin');
}

export async function adminLogout(): Promise<void> {
  await revokeSession(db(), await readCookie(ADMIN_COOKIE));
  await clearSessionCookie(ADMIN_COOKIE, '/admin');
  redirect('/admin/login');
}

const setupSchema = z.object({
  token: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  password: z.string(),
});

export async function adminSetup(_: FormState, form: FormData): Promise<FormState> {
  const expected = env().ADMIN_SETUP_TOKEN;
  if (!expected)
    return { error: 'Setup is switched off. Set ADMIN_SETUP_TOKEN on the server to use it.' };
  const parsed = setupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: 'Fill in every field with a valid name and email.' };
  if (!safeEqual(parsed.data.token, expected)) return { error: 'The setup token is not right.' };
  try {
    await createFirstAdmin(db(), parsed.data, await requestContext());
  } catch (error) {
    if (error instanceof SetupError) {
      return {
        error: {
          already_done: 'A Super Admin already exists. Sign in instead.',
          email_taken: 'An account already uses this email.',
          weak_password: 'Use at least 10 characters, with letters and a digit.',
        }[error.problem],
      };
    }
    throw error;
  }
  redirect('/admin/login?setup=done');
}
