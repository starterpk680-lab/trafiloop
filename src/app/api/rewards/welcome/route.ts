import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = db.getProfileById(userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (!user.email_verified) {
    return NextResponse.json(
      { error: 'Email verification is required before claiming your welcome credits' },
      { status: 403 }
    );
  }

  if (user.welcome_bonus_claimed) {
    return NextResponse.json({ error: 'Welcome bonus has already been claimed' }, { status: 400 });
  }

  const result = db.verifyEmail(userId);
  const wallet = db.getWallet(userId);

  return NextResponse.json({
    success: true,
    credits: result.creditsAdded,
    wallet,
    message: '100 Free Starter Credits added to your balance!',
  });
}
