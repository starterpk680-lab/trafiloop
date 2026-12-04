import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { PlatformChannel, CampaignMode, ActionType } from '@/lib/types';
import { sanitizeTargetUrl } from '@/lib/url-sanitizer';
import { isUrlAllowedForRegisteredWebsite } from '@/lib/domain-validator';
import { sendCampaignSuccessEmail } from '@/lib/email-service';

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
  const rawCampaigns = db.getCampaigns(
    platform || undefined,
    mode || undefined,
    userId || undefined,
    sortBy || undefined
  );

  const completedSet = userId ? db.getCompletedCampaignIds(userId) : new Set<string>();
  const campaigns = rawCampaigns.map((c) => ({
    ...c,
    viewer_completed: completedSet.has(c.id),
  }));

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

  // Mandatory Email Verification Gate for Campaign Launching
  if (!user.email_verified) {
    return NextResponse.json(
      {
        error:
          'Email verification required: Please verify your email address to launch campaigns. Check your inbox for your 6-digit code or 1-click verification link.',
      },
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

    // Validate & sanitize URL against protocol exploits, shorteners, bots, SSRF and malware
    const urlCheck = sanitizeTargetUrl(target_url, {
      allowPlatformHost: user.role === 'admin',
    });
    if (!urlCheck.valid || !urlCheck.cleanUrl) {
      return NextResponse.json({ error: urlCheck.error || 'Invalid target URL' }, { status: 400 });
    }
    const cleanTargetUrl = urlCheck.cleanUrl;

    // Enforce registered website ownership for ALL non-admin website campaigns
    if (platform === 'website' && user.role !== 'admin') {
      const verifiedDomains = db
        .getVerifiedAssets(userId)
        .filter((a) => a.asset_type === 'website' && a.status === 'verified')
        .map((a) => a.identifier);
      const allowedDomains = [
        ...(user.website_domain ? [user.website_domain] : []),
        ...verifiedDomains,
      ];
      const domainCheck = isUrlAllowedForRegisteredWebsite(cleanTargetUrl, allowedDomains);
      if (!domainCheck.allowed) {
        return NextResponse.json(
          { error: domainCheck.error || 'Campaign URL must match your registered website domain.' },
          { status: 403 }
        );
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
    const requiresAdminReview = result.campaign?.status === 'pending_review';

    // Automatic success email when a campaign goes live immediately
    if (result.campaign && result.campaign.status === 'active' && user.email) {
      const displayName = user.display_name || user.username;
      const camp = result.campaign;
      sendCampaignSuccessEmail({
        to: user.email,
        name: displayName,
        campaignTitle: camp.title,
        targetUrl: camp.target_url,
        eventType: 'launched',
        completedViews: camp.completed_quantity,
        targetViews: camp.target_quantity,
        mode: camp.mode,
      })
        .then((mailRes) => {
          db.recordEngagementEmailLog({
            user_id: user.id,
            username: user.username,
            display_name: displayName,
            email: user.email,
            email_type: 'campaign_success_launch',
            template_name: 'campaign_success_launch',
            subject: `Campaign Live! "${camp.title}" is now receiving visitors on TrafiLoop`,
            mocked: mailRes.mocked,
            sent_at: new Date().toISOString(),
          });
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      requiresAdminReview,
      campaign: result.campaign,
      wallet,
      message: requiresAdminReview
        ? 'Campaign submitted for one-time admin review! Once your email is approved, this campaign goes live and future campaigns launch instantly.'
        : 'Campaign launched successfully!',
    });
  } catch (err) {
    console.error('Create campaign error:', err);
    return NextResponse.json({ error: 'Failed to create campaign' }, { status: 500 });
  }
}
