import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { sendCampaignSuccessEmail } from '@/lib/email-service';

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

    // Send automatic success email when a campaign completes 100% of its target views
    if (result.completedCampaign && result.completedCampaignOwner?.email) {
      const owner = result.completedCampaignOwner;
      const camp = result.completedCampaign;
      const ownerName = owner.display_name || owner.username;
      sendCampaignSuccessEmail({
        to: owner.email,
        name: ownerName,
        campaignTitle: camp.title,
        targetUrl: camp.target_url,
        eventType: 'completed',
        completedViews: camp.completed_quantity,
        targetViews: camp.target_quantity,
        mode: camp.mode,
      })
        .then((mailRes) => {
          db.recordEngagementEmailLog({
            user_id: owner.id,
            username: owner.username,
            display_name: ownerName,
            email: owner.email,
            email_type: 'campaign_success_completed',
            template_name: 'campaign_success_completed',
            subject: `Campaign Completed! "${camp.title}" reached ${camp.completed_quantity}/${camp.target_quantity} views`,
            mocked: mailRes.mocked,
            sent_at: new Date().toISOString(),
          });
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      payout: result.payout,
      mode: result.mode,
      isReturnVisitCompleted: Boolean(result.isReturnVisitCompleted),
      campaignsResumed: Boolean(result.campaignsResumed),
      wallet: updatedWallet,
      message: result.isReturnVisitCompleted
        ? result.campaignsResumed
          ? '1:1 Return Visit verified! Your paused 1:1 campaign delivery has automatically resumed.'
          : '1:1 Return Visit verified! Thank you for supporting peer reciprocity.'
        : result.mode === 'credit_paid'
        ? `Verified! +${result.payout} Credits deposited into your wallet.`
        : '1:1 Reciprocal View verified! Submit your registered site URL below to receive a return visit.',
    });
  } catch (err) {
    console.error('Complete session error:', err);
    return NextResponse.json({ error: 'Failed to complete session' }, { status: 500 });
  }
}
