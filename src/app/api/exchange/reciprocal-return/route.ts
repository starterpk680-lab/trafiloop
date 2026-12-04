import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { sendReciprocalPauseEmail } from '@/lib/email-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pendingReturns = db.getPendingReciprocalReturnsForOwner(userId);
  return NextResponse.json({ pendingReturns });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { campaignId, sessionId, submittedUrl } = await req.json();
    if (!campaignId || !sessionId || !submittedUrl) {
      return NextResponse.json(
        { error: 'Campaign ID, session ID, and your registered website URL are required.' },
        { status: 400 }
      );
    }

    const res = db.submitReciprocalReturnUrl(userId, campaignId, sessionId, submittedUrl);
    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    if (res.pauseEmailPayload) {
      const { owner, campaignTitle, pendingUrls } = res.pauseEmailPayload;
      const ownerName = owner.display_name || owner.username;
      const mailRes = await sendReciprocalPauseEmail({
        to: owner.email,
        name: ownerName,
        campaignTitle,
        pendingUrls,
      }).catch(() => ({ success: false, mocked: false }));

      db.recordEngagementEmailLog({
        user_id: owner.id,
        username: owner.username,
        display_name: ownerName,
        email: owner.email,
        email_type: 'reciprocal_3_pause',
        template_name: 'reciprocal_3_pause',
        subject: `Action Required: View 3 submitted sites to resume "${campaignTitle}" on TrafiLoop`,
        mocked: 'mocked' in mailRes ? mailRes.mocked : false,
        sent_at: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      success: true,
      returnVisit: res.returnVisit,
      autoPausedOwner: Boolean(res.autoPausedOwner),
      message: 'Your website URL has been sent to the 1:1 campaign owner!',
    });
  } catch (err) {
    console.error('Submit reciprocal return URL error:', err);
    return NextResponse.json({ error: 'Failed to submit reciprocal site URL' }, { status: 500 });
  }
}
