import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { executeInactivityEngagementSweep } from '@/lib/engagement-automation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const logs = db.getEngagementEmailLogs(100);
  const candidates = db.getInactivityAutomationCandidates();

  return NextResponse.json({
    logs,
    pendingMarketingCount: candidates.marketingCandidates.length,
    pendingPolicyBlockCount: candidates.policyBlockCandidates.length,
    blockedProfiles: db
      .getAllUsers()
      .filter((u) => u.profile_policy_blocked)
      .map((u) => ({
        id: u.id,
        username: u.username,
        display_name: u.display_name,
        email: u.email,
        profile_policy_blocked_at: u.profile_policy_blocked_at,
        profile_policy_block_reason: u.profile_policy_block_reason,
      })),
  });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;
  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    if (body.action === 'restore_profile' && body.targetUserId) {
      const ok = db.restorePolicyBlockedProfile(userId, body.targetUserId);
      return NextResponse.json({ success: ok });
    }

    const sweep = await executeInactivityEngagementSweep({ opportunistic: false });
    return NextResponse.json({
      success: true,
      ...sweep,
      logs: db.getEngagementEmailLogs(100),
    });
  } catch (err) {
    console.error('Engagement sweep error:', err);
    return NextResponse.json({ error: 'Failed to run engagement sweep' }, { status: 500 });
  }
}
