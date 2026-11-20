import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { sessionId, sessionNonce } = await req.json();

    if (!sessionId || !sessionNonce) {
      return NextResponse.json({ error: 'Session ID and session nonce are required' }, { status: 400 });
    }

    const result = db.completeExchangeSession(sessionId, userId, sessionNonce);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const updatedWallet = db.getWallet(userId);

    return NextResponse.json({
      success: true,
      payout: result.payout,
      mode: result.mode,
      wallet: updatedWallet,
      message:
        result.mode === 'credit_paid'
          ? `Verified! +${result.payout} Credits deposited into your wallet.`
          : '1:1 Reciprocal View verified! 1 delivery slot added to your pool.',
    });
  } catch (err) {
    console.error('Complete session error:', err);
    return NextResponse.json({ error: 'Failed to complete session' }, { status: 500 });
  }
}
