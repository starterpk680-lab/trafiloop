import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = db.claimDailyStreak(userId);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const wallet = db.getWallet(userId);
  const user = db.getProfileById(userId);

  return NextResponse.json({
    success: true,
    streakDay: result.streakDay,
    reward: result.reward,
    newBalance: result.newBalance,
    user,
    wallet,
    message: `Day ${result.streakDay} Streak Claimed! +${result.reward} Credits deposited.`,
  });
}
