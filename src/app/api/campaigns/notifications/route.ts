import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const since = searchParams.get('since');

  const summary = db.getUnseenCampaignSummary(userId, since);
  const notifications = db.getUserNotifications(userId).slice(0, 10);
  const unreadAlerts = notifications.filter((n) => !n.read).length;

  return NextResponse.json({
    ...summary,
    unreadAlerts,
    notifications,
  });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    if (body.notificationId) {
      db.markNotificationAsRead(body.notificationId, userId);
    } else if (body.markAllRead) {
      const list = db.getUserNotifications(userId);
      list.forEach((n) => {
        if (!n.read) db.markNotificationAsRead(n.id, userId);
      });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}
