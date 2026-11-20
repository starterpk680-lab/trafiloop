import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const questStatus = db.getDailyQuestStatus(userId);
  return NextResponse.json({ success: true, quest: questStatus });
}

export async function POST() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = db.claimDailyQuest(userId);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const wallet = db.getWallet(userId);
  return NextResponse.json({
    success: true,
    rewardCredits: result.rewardCredits,
    newBalance: result.newBalance,
    wallet,
    message: 'Daily Surf Quest bonus unlocked! +25 Credits added to your wallet.',
  });
}
