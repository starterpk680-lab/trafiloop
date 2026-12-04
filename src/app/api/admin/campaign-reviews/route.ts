import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { syncCampaignToMySQL, syncWalletToMySQL } from '@/lib/mysql';
import { sendCampaignSuccessEmail } from '@/lib/email-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const queue = db.getCampaignReviewQueue();
  return NextResponse.json(queue);
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  try {
    const { action, campaignId, reason } = await req.json();

    if (!campaignId) {
      return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
    }

    if (action === 'approve') {
      const res = db.approveUserFirstCampaign(campaignId, userId);
      if (!res.success || !res.campaign) {
        return NextResponse.json({ error: res.error || 'Failed to approve campaign' }, { status: 400 });
      }
      await syncCampaignToMySQL(res.campaign).catch(() => {});
      if (res.creator?.email && res.campaign.status === 'active') {
        const name = res.creator.display_name || res.creator.username;
        const mailRes = await sendCampaignSuccessEmail({
          to: res.creator.email,
          name,
          campaignTitle: res.campaign.title,
          targetUrl: res.campaign.target_url,
          eventType: 'launched',
          completedViews: res.campaign.completed_quantity,
          targetViews: res.campaign.target_quantity,
          mode: res.campaign.mode,
        }).catch(() => ({ success: false, mocked: false }));
        db.recordEngagementEmailLog({
          user_id: res.creator.id,
          username: res.creator.username,
          display_name: name,
          email: res.creator.email,
          email_type: 'campaign_success_launch',
          template_name: 'campaign_success_launch',
          subject: `Campaign Live! "${res.campaign.title}" is now receiving visitors on TrafiLoop`,
          mocked: 'mocked' in mailRes ? mailRes.mocked : false,
          sent_at: new Date().toISOString(),
        });
      }
      return NextResponse.json({
        success: true,
        message: 'Campaign approved! Publisher is now trusted for instant future launches.',
        campaign: res.campaign,
      });
    }

    if (action === 'reject_spam') {
      const res = db.rejectCampaignForSpamEmail(campaignId, userId, reason);
      if (!res.success || !res.campaign) {
        return NextResponse.json({ error: res.error || 'Failed to reject campaign' }, { status: 400 });
      }
      const wallet = db.getWallet(res.campaign.creator_id);
      await syncCampaignToMySQL(res.campaign).catch(() => {});
      if (wallet) await syncWalletToMySQL(wallet).catch(() => {});
      return NextResponse.json({
        success: true,
        message: 'Campaign rejected as spam email and escrowed credits refunded.',
        campaign: res.campaign,
      });
    }

    return NextResponse.json({ error: 'Invalid review action' }, { status: 400 });
  } catch (err) {
    console.error('Campaign review error:', err);
    return NextResponse.json({ error: 'Failed to process campaign review' }, { status: 500 });
  }
}
