import { currentAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';

export const dynamic = 'force-dynamic';

/** Unread notification count for the signed-in Super Admin, polled by the header bell. */
export async function GET(): Promise<Response> {
  const session = await currentAdmin();
  if (!session) return Response.json({ error: 'Sign in' }, { status: 401 });
  const unread = await db().notification.count({ where: { userId: session.userId, readAt: null } });
  return Response.json({ unread }, { headers: { 'cache-control': 'no-store' } });
}
