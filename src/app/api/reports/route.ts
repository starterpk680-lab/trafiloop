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
    return NextResponse.json({ error: 'Email verification required to file reports' }, { status: 403 });
  }

  try {
    const { campaignId, reasonCategory, description, evidence } = await req.json();

    if (!campaignId || !reasonCategory || !description) {
      return NextResponse.json({ error: 'Campaign, reason category and description are required' }, { status: 400 });
    }

    if (description.trim().length < 10) {
      return NextResponse.json({ error: 'Please provide at least 10 characters explaining the issue' }, { status: 400 });
    }

    const result = db.reportFraud(userId, campaignId, reasonCategory, description.trim(), evidence);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      autoFlagged: result.autoFlagged,
      message: result.autoFlagged
        ? 'Report submitted. Circuit breaker triggered: this campaign has been temporarily auto-flagged and removed from the active queue.'
        : 'Report submitted successfully. Our automated security engine and moderators will review this campaign.',
    });
  } catch (err) {
    console.error('Report submission error:', err);
    return NextResponse.json({ error: 'Failed to submit report' }, { status: 500 });
  }
}
