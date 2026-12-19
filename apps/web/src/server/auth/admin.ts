import 'server-only';
import { redirect } from 'next/navigation';
import { db } from '../db';
import { ADMIN_COOKIE, readCookie } from './cookies';
import { findSession, type ActiveSession } from './sessions';

/** The signed-in Super Admin, or null. */
export async function currentAdmin(): Promise<ActiveSession | null> {
  const session = await findSession(db(), await readCookie(ADMIN_COOKIE), { tenantId: null });
  return session?.user.isPlatformAdmin ? session : null;
}

/** For every admin page and action: sends anyone else to the sign-in page. */
export async function requireAdmin(): Promise<ActiveSession> {
  const session = await currentAdmin();
  if (!session) redirect('/admin/login');
  return session;
}
