import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const user = db.getProfileById(userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (user.is_suspended) {
    return NextResponse.json({ error: 'Account suspended' }, { status: 403 });
  }

  try {
    const { campaignId, returnId } = await req.json();

    if (returnId) {
      const retRes = db.startReciprocalReturnSession(userId, returnId);
      if (!retRes.success) {
        return NextResponse.json({ error: retRes.error }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        isReturnVisit: true,
        session: retRes.session,
        campaign: retRes.campaign,
      });
    }

    if (!campaignId) {
      return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 });
    }

    const campaign = db.getCampaignById(campaignId);
    if (!campaign) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    // Check connected social account requirement if social channel
    if (campaign.platform !== 'website') {
      const socialAccounts = db.getSocialAccounts(userId);
      const isConnected = socialAccounts.some((s) => s.platform === campaign.platform && s.is_connected);
      if (!isConnected) {
        return NextResponse.json(
          {
            error: `In-site ${campaign.platform.toUpperCase()} connection required. Please connect your verified account in Connected Platforms before earning from this queue.`,
            requiresSocialConnection: true,
            platform: campaign.platform,
          },
          { status: 403 }
        );
      }
    }

    const result = db.startExchangeSession(userId, campaignId);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      session: result.session,
      campaign: result.campaign,
    });
  } catch (err) {
    console.error('Start session error:', err);
    return NextResponse.json({ error: 'Failed to initiate exchange session' }, { status: 500 });
  }
}
