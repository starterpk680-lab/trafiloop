import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const sessionUserId = await getSessionUserId();
    const body = await req.json().catch(() => ({}));
    const targetUserId = body.userId || sessionUserId;

    if (!targetUserId) {
      return NextResponse.json({ error: 'Authentication required to verify email' }, { status: 401 });
    }

    const result = db.verifyEmail(targetUserId);
    if (!result.success) {
      return NextResponse.json({ error: 'Verification failed. User not found.' }, { status: 404 });
    }

    const user = db.getProfileById(targetUserId);
    const wallet = db.getWallet(targetUserId);

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully! 100 Free Starter Credits have been deposited into your wallet.',
      creditsAdded: result.creditsAdded,
      user,
      wallet,
    });
  } catch (err) {
    console.error('Email verification error:', err);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
