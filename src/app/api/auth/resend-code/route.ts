import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { sendVerificationEmail } from '@/lib/email-service';

export async function POST(req: NextRequest) {
  try {
    const sessionUserId = await getSessionUserId();
    const body = await req.json().catch(() => ({}));
    const email = body.email?.trim().toLowerCase();

    let user = sessionUserId ? db.getProfileById(sessionUserId) : null;
    if (!user && email) {
      user = db.getProfileByEmail(email) || db.getProfileByCanonicalEmail(email) || null;
    }

    if (!user) {
      return NextResponse.json({ error: 'User account not found.' }, { status: 404 });
    }

    if (user.email_verified) {
      return NextResponse.json({ error: 'Your email address is already verified.' }, { status: 400 });
    }

    // Generate fresh 6-digit code and token
    const details = db.generateVerificationDetails(user.id);
    if (!details) {
      return NextResponse.json({ error: 'Failed to generate verification details.' }, { status: 500 });
    }

    // Send email via Hostinger SMTP
    const dispatch = await sendVerificationEmail({
      to: user.email,
      username: user.username,
      code: details.code,
      token: details.token,
    });

    if (!dispatch.success && !dispatch.mocked) {
      return NextResponse.json(
        { error: 'Failed to dispatch verification email. Please try again shortly.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `A fresh 6-digit verification code has been dispatched to ${user.email}.`,
    });
  } catch (err) {
    console.error('Resend verification code error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
