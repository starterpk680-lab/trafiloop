import 'server-only';
import { cookies, headers } from 'next/headers';
import { env } from '../env';
import { clientAddress } from '../rate-limit';

const secure = () => env().NODE_ENV === 'production';

export const ADMIN_COOKIE = 'tl_admin';
export const SCHOOL_COOKIE = 'tl_school';

/**
 * Session cookies are httpOnly, SameSite=Lax and limited to one path: the
 * admin console's cookie is sent only to /admin, and a school's only to
 * /<slug>. A browser therefore never sends one school's session to another.
 */
export async function setSessionCookie(
  name: string,
  path: string,
  token: string,
  maxAgeSeconds: number,
) {
  (await cookies()).set(name, token, {
    httpOnly: true,
    secure: secure(),
    sameSite: 'lax',
    path,
    maxAge: maxAgeSeconds,
  });
}

export async function readCookie(name: string): Promise<string | undefined> {
  return (await cookies()).get(name)?.value;
}

export async function clearSessionCookie(name: string, path: string) {
  (await cookies()).set(name, '', {
    httpOnly: true,
    secure: secure(),
    sameSite: 'lax',
    path,
    maxAge: 0,
  });
}

/** The visitor's address, browser and host, for audit records and sign-in history. */
export async function requestContext() {
  const h = await headers();
  return {
    ip: clientAddress(h),
    userAgent: h.get('user-agent') ?? undefined,
    host: h.get('host') ?? env().APP_BASE_DOMAIN,
  };
}
