import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId, setSessionUser } from '@/lib/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'Verification token is required' }, { status: 400 });
  }

  const result = db.verifyEmailWithToken(token);
  if (!result.success || !result.user) {
    return NextResponse.json({ error: result.error || 'Verification failed' }, { status: 400 });
  }

  await setSessionUser(result.user.id);
  const wallet = db.getWallet(result.user.id);

  return NextResponse.json({
    success: true,
    message: 'Email verified successfully! 100 Free Starter Credits have been unlocked.',
    creditsAdded: result.creditsAdded || 0,
    user: result.user,
    wallet,
  });
}

export async function POST(req: NextRequest) {
  try {
    const sessionUserId = await getSessionUserId();
    const body = await req.json().catch(() => ({}));
    const { token, code, email } = body;

    // 1. One-Click Token Verification
    if (token) {
      const result = db.verifyEmailWithToken(token);
      if (!result.success || !result.user) {
        return NextResponse.json({ error: result.error || 'Invalid or expired verification token' }, { status: 400 });
      }

      await setSessionUser(result.user.id);
      const wallet = db.getWallet(result.user.id);
      return NextResponse.json({
        success: true,
        message: 'Email verified successfully! 100 Free Starter Credits have been deposited into your wallet.',
        creditsAdded: result.creditsAdded,
        user: result.user,
        wallet,
      });
    }

    // 2. 6-Digit Code Verification
    if (code) {
      const targetIdentifier = email || sessionUserId;
      if (!targetIdentifier) {
        return NextResponse.json({ error: 'Email address or active session is required to verify code' }, { status: 400 });
      }

      const result = db.verifyEmailWithCode(targetIdentifier, code);
      if (!result.success || !result.user) {
        return NextResponse.json({ error: result.error || 'Verification failed. Please check your code.' }, { status: 400 });
      }

      await setSessionUser(result.user.id);
      const wallet = db.getWallet(result.user.id);
      return NextResponse.json({
        success: true,
        message: 'Email verified successfully! 100 Free Starter Credits have been deposited into your wallet.',
        creditsAdded: result.creditsAdded,
        user: result.user,
        wallet,
      });
    }

    // 3. Fallback direct session verification
    const targetUserId = body.userId || sessionUserId;
    if (!targetUserId) {
      return NextResponse.json({ error: 'Authentication or code required to verify email' }, { status: 401 });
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
