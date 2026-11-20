import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const stats = db.getLiquidityStats();
  const seedCampaigns = db.getPlatformSeedCampaigns();

  return NextResponse.json({ stats, seedCampaigns });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'toggle_liquidity') {
      const enabled = Boolean(body.enabled);
      const integrations = db.togglePlatformLiquidity(userId, enabled);
      return NextResponse.json({ success: true, integrations, stats: db.getLiquidityStats() });
    }

    if (action === 'add_seed_campaign') {
      const { title, target_url, required_duration_sec, cost_per_action, target_quantity, mode } = body;
      if (!title || !target_url) {
        return NextResponse.json({ error: 'Title and URL are required' }, { status: 400 });
      }

      try {
        new URL(target_url);
      } catch {
        return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
      }

      const res = db.addPlatformSeedCampaign(
        userId,
        title,
        target_url,
        Number(required_duration_sec) || 30,
        Number(cost_per_action) || 15,
        Number(target_quantity) || 500,
        mode || 'credit_paid'
      );

      if (!res.success) {
        return NextResponse.json({ error: res.error }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        campaign: res.campaign,
        stats: db.getLiquidityStats(),
      });
    }

    if (action === 'toggle_campaign') {
      const { campaignId } = body;
      const campaign = db.getCampaignById(campaignId);
      if (!campaign) {
        return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
      }

      campaign.status = campaign.status === 'active' ? 'paused' : 'active';
      campaign.updated_at = new Date().toISOString();
      db.logAdminAction(userId, 'TOGGLE_SEED_CAMPAIGN', campaign.id, {
        status: campaign.status,
      });

      return NextResponse.json({
        success: true,
        status: campaign.status,
        stats: db.getLiquidityStats(),
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('Liquidity admin error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
