import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = db.getProfileById(userId);
  if (!user?.email_verified) {
    return NextResponse.json({ error: 'Email verification required before linking social platforms' }, { status: 403 });
  }

  try {
    const { platform, handle } = await req.json();

    if (!platform || !handle) {
      return NextResponse.json({ error: 'Platform and handle are required' }, { status: 400 });
    }

    if (!['youtube', 'instagram', 'tiktok'].includes(platform)) {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    const result = db.connectSocialAccount(userId, platform, handle);
    return NextResponse.json({
      success: true,
      account: result.account,
      message: `Successfully connected ${platform.toUpperCase()} account (${handle}).`,
    });
  } catch (err) {
    console.error('Connect platform error:', err);
    return NextResponse.json({ error: 'Failed to connect platform account' }, { status: 500 });
  }
}
