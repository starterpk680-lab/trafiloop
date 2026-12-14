'use server';

import { registrationSchema, type RegistrationInput } from '@trafiloop/shared';
import { headers } from 'next/headers';
import { verifyCaptcha } from '@/server/captcha';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import { clientAddress, RateLimiter } from '@/server/rate-limit';
import {
  RegistrationError,
  registerSchool,
  resendVerification,
} from '@/server/services/registration';

const registerLimiter = new RateLimiter(5, 3_600_000);
const resendLimiter = new RateLimiter(5, 3_600_000);

export type RegisterResult =
  | { ok: true; email: string; slug: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof RegistrationInput, string>> };

const problemMessages: Record<
  RegistrationError['problem'],
  { field?: keyof RegistrationInput; message: string }
> = {
  email_taken: {
    field: 'adminEmail',
    message: 'An account already uses this email. Sign in instead, or use another email.',
  },
  slug_taken: {
    field: 'slug',
    message: 'Another institute took this address a moment ago. Choose another.',
  },
  slug_reserved: { field: 'slug', message: 'This address is reserved. Choose another.' },
  not_ready: { message: 'Registration is not open yet. Please try again later.' },
};

export async function submitRegistration(
  input: RegistrationInput & { captchaToken?: string; companyFax?: string },
): Promise<RegisterResult> {
  const requestHeaders = await headers();
  const ip = clientAddress(requestHeaders);
  const userAgent = requestHeaders.get('user-agent') ?? undefined;

  // A hidden field people never see; automated scripts tend to fill it in.
  if (input.companyFax) return { ok: false, message: 'We could not accept this registration.' };
  if (!registerLimiter.take(ip)) {
    return {
      ok: false,
      message: 'Too many registrations from your network. Please try again in an hour.',
    };
  }
  if (!(await verifyCaptcha(input.captchaToken, ip))) {
    return { ok: false, message: 'Please complete the security check and try again.' };
  }

  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof RegistrationInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof RegistrationInput | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: 'Some details need another look.', fieldErrors };
  }

  try {
    const result = await registerSchool(db(), parsed.data, { appUrl: appUrl(), ip, userAgent });
    return { ok: true, email: result.email, slug: result.slug };
  } catch (error) {
    if (error instanceof RegistrationError) {
      const { field, message } = problemMessages[error.problem];
      return { ok: false, message, fieldErrors: field ? { [field]: message } : undefined };
    }
    console.error('registration failed', error);
    return {
      ok: false,
      message: 'Something went wrong on our side. Please try again in a few minutes.',
    };
  }
}

/** Sends a fresh verification link. Says the same thing whether or not the email exists. */
export async function resendVerificationEmail(email: string): Promise<{ message: string }> {
  const ip = clientAddress(await headers());
  if (!resendLimiter.take(ip))
    return { message: 'Too many requests. Please try again in an hour.' };
  await resendVerification(db(), String(email).slice(0, 254), { appUrl: appUrl() });
  return { message: 'If that email is waiting for verification, a new link is on its way.' };
}
