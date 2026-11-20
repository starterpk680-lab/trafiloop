import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const logs = db.getAdminAuditLogs();
  return NextResponse.json({ logs });
}
