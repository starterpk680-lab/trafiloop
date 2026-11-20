import { cookies } from 'next/headers';
import crypto from 'crypto';

const SESSION_COOKIE_NAME = 'trafiloop_session';
const SECRET_KEY = process.env.SESSION_SECRET || 'trafiloop_super_secret_encryption_key_2026';

export async function setSessionUser(userId: string) {
  const cookieStore = await cookies();
  const timestamp = Date.now();
  const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(`${userId}:${timestamp}`)
    .digest('hex');
  const payload = Buffer.from(JSON.stringify({ userId, timestamp, signature })).toString('base64');

  cookieStore.set(SESSION_COOKIE_NAME, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  });
}

export async function getSessionUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (!cookie?.value) return null;

    const decoded = Buffer.from(cookie.value, 'base64').toString('utf-8');
    const { userId, timestamp, signature } = JSON.parse(decoded);

    const expectedSig = crypto
      .createHmac('sha256', SECRET_KEY)
      .update(`${userId}:${timestamp}`)
      .digest('hex');

    if (signature !== expectedSig) {
      return null;
    }

    return userId;
  } catch {
    return null;
  }
}

export async function clearSessionUser() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
