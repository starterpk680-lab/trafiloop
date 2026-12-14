'use server';

import { headers } from 'next/headers';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import { clientAddress, RateLimiter } from '@/server/rate-limit';
import { verifyEmail, VerifyError } from '@/server/services/registration';

const limiter = new RateLimiter(20, 3_600_000);

export type VerifyResult =
  | { ok: true; schoolName: string; slug: string }
  | { ok: false; message: string; canResend: boolean };

export async function confirmEmail(token: string): Promise<VerifyResult> {
  const requestHeaders = await headers();
  const ip = clientAddress(requestHeaders);
  if (!limiter.take(ip))
    return { ok: false, message: 'Too many attempts. Please try again later.', canResend: false };
  try {
    const result = await verifyEmail(db(), String(token).slice(0, 200), {
      appUrl: appUrl(),
      ip,
      userAgent: requestHeaders.get('user-agent') ?? undefined,
    });
    return { ok: true, ...result };
  } catch (error) {
    if (error instanceof VerifyError) {
      const messages = {
        invalid: 'This link is not valid. It may have been replaced by a newer one.',
        expired: 'This link has expired.',
        used: 'This email is already confirmed. Your application is with our review team.',
      } as const;
      return { ok: false, message: messages[error.problem], canResend: error.problem !== 'used' };
    }
    console.error('email verification failed', error);
    return {
      ok: false,
      message: 'Something went wrong on our side. Please try again.',
      canResend: false,
    };
  }
}
