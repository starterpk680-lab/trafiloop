import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { setSessionUser, clearSessionUser } from '@/lib/session';
import { executeInactivityEngagementSweep } from '@/lib/engagement-automation';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const cleanInput = email.trim().toLowerCase();
    const user =
      db.getProfileByEmail(cleanInput) ||
      db.getProfileByUsername(cleanInput) ||
      db.getProfileByCanonicalEmail(cleanInput);

    if (!user) {
      return NextResponse.json({ error: 'No account found with this email or username' }, { status: 404 });
    }

    // Strict Sole Administrator Password Enforcement
    const isAdminAccount = user.role === 'admin' || user.email.toLowerCase() === 'admin@trafiloop.org';
    if (isAdminAccount) {
      if (password !== 'Pak987987') {
        return NextResponse.json(
          { error: 'Invalid password for administrator' },
          { status: 401 }
        );
      }
    }

    if (user.is_banned || user.is_suspended) {
      return NextResponse.json(
        {
          error: user.is_banned
            ? `This account has been permanently banned: ${user.ban_reason || 'Violation of exchange policies'}. You may submit an appeal to administration.`
            : 'This account has been suspended due to trust score or terms violations.',
          is_banned: user.is_banned,
          ban_reason: user.ban_reason,
          userId: user.id,
        },
        { status: 403 }
      );
    }

    db.touchUserLogin(user.id);
    // Run opportunistic background re-engagement sweep at most once per hour
    executeInactivityEngagementSweep({ opportunistic: true }).catch(() => {});

    await setSessionUser(user.id);
    const wallet = db.getWallet(user.id);
    const socialAccounts = db.getSocialAccounts(user.id);

    return NextResponse.json({
      success: true,
      user,
      wallet,
      socialAccounts,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error during login' }, { status: 500 });
  }
}

export async function DELETE() {
  await clearSessionUser();
  return NextResponse.json({ success: true, message: 'Logged out successfully' });
}
