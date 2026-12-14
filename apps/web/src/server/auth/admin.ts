import 'server-only';
import { redirect } from 'next/navigation';
import { db } from '../db';
import { ADMIN_COOKIE, readCookie } from './cookies';
import { findSession, type ActiveSession } from './sessions';

/** The signed-in admin's session, even if MFA is not done yet. */
export async function adminSessionAnyStage(): Promise<ActiveSession | null> {
  const session = await findSession(db(), await readCookie(ADMIN_COOKIE), { tenantId: null });
  return session?.user.isPlatformAdmin ? session : null;
}

/** The fully signed-in Super Admin (password and authenticator code), or null. */
export async function currentAdmin(): Promise<ActiveSession | null> {
  const session = await adminSessionAnyStage();
  return session?.mfaPassed ? session : null;
}

/** For every admin page and action: sends anyone else to the sign-in page. */
export async function requireAdmin(): Promise<ActiveSession> {
  const session = await adminSessionAnyStage();
  if (!session) redirect('/admin/login');
  if (!session.mfaPassed) redirect('/admin/mfa');
  return session;
}
