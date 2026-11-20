import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { PlatformChannel, CampaignMode, ActionType } from '@/lib/types';
import { sanitizeTargetUrl } from '@/lib/url-sanitizer';
import { isUrlAllowedForRegisteredWebsite } from '@/lib/domain-validator';

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  const { searchParams } = new URL(req.url);

  const platform = searchParams.get('platform') as PlatformChannel | null;
  const mode = searchParams.get('mode') as CampaignMode | null;
  const sortBy = searchParams.get('sortBy') as 'highest_payout' | 'lowest_duration' | 'highest_duration' | 'newest' | null;
  const userOnly = searchParams.get('userOnly') === 'true';

  if (userOnly) {
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const myCampaigns = db.getUserCampaigns(userId);
    return NextResponse.json({ campaigns: myCampaigns });
  }

  // Browse active exchange queue (exclude caller's campaigns to prevent self-farming)
  const campaigns = db.getCampaigns(
    platform || undefined,
    mode || undefined,
    userId || undefined,
    sortBy || undefined
  );

  return NextResponse.json({ campaigns });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const user = db.getProfileById(userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (!user.email_verified) {
    return NextResponse.json(
      { error: 'Email verification required before creating campaigns' },
      { status: 403 }
    );
  }

  if (user.is_suspended) {
    return NextResponse.json({ error: 'Account suspended' }, { status: 403 });
  }

  try {
    const {
      platform,
      mode,
      action_type,
      title,
      target_url,
      required_duration_sec,
      target_quantity,
      cost_per_action,
    } = await req.json();

    if (!platform || !mode || !title || !target_url || !target_quantity) {
      return NextResponse.json({ error: 'All campaign fields are required' }, { status: 400 });
    }

    // Validate & sanitize URL against protocol exploits, shorteners, SSRF and malware
    const urlCheck = sanitizeTargetUrl(target_url);
    if (!urlCheck.valid || !urlCheck.cleanUrl) {
      return NextResponse.json({ error: urlCheck.error || 'Invalid target URL' }, { status: 400 });
    }
    const cleanTargetUrl = urlCheck.cleanUrl;

    // One User = One Site Binding: Verify campaign target URL belongs to user's registered domain or its subpages
    if (platform === 'website' && user.role !== 'admin' && user.website_domain) {
      const siteCheck = isUrlAllowedForRegisteredWebsite(cleanTargetUrl, user.website_domain);
      if (!siteCheck.allowed) {
        return NextResponse.json({ error: siteCheck.error }, { status: 400 });
      }
    }

    const duration = Math.max(15, Math.min(300, Number(required_duration_sec) || 30));
    const quantity = Math.max(1, Number(target_quantity));
    const cost = mode === 'credit_paid' ? Math.max(1, Number(cost_per_action) || 15) : 0;

    const result = db.createCampaign(
      userId,
      platform as PlatformChannel,
      mode as CampaignMode,
      action_type as ActionType || 'view',
      title.trim().slice(0, 120),
      cleanTargetUrl,
      duration,
      quantity,
      cost
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const wallet = db.getWallet(userId);
    return NextResponse.json({
      success: true,
      campaign: result.campaign,
      wallet,
      message: 'Campaign launched successfully!',
    });
  } catch (err) {
    console.error('Create campaign error:', err);
    return NextResponse.json({ error: 'Failed to create campaign' }, { status: 500 });
  }
}
