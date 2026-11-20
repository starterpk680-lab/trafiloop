import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { sessionId, deltaSec } = await req.json();

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
    }

    const result = db.heartbeatSession(sessionId, userId, Number(deltaSec) || 5);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      accumulatedSec: result.accumulatedSec,
      watchUnlocked: result.watchUnlocked,
      status: result.status,
    });
  } catch (err) {
    console.error('Heartbeat error:', err);
    return NextResponse.json({ error: 'Heartbeat processing failed' }, { status: 500 });
  }
}
