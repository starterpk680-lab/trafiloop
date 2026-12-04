import { db } from './db';
import {
  sendInactiveMarketingEmail,
  sendProfilePolicyBlockedEmail,
} from './email-service';

let sweepRunning = false;

export async function executeInactivityEngagementSweep({
  opportunistic = false,
  maxPerRun = 20,
}: {
  opportunistic?: boolean;
  maxPerRun?: number;
} = {}): Promise<{
  skipped?: boolean;
  marketingSentCount: number;
  policyBlockedCount: number;
}> {
  if (sweepRunning) {
    return { skipped: true, marketingSentCount: 0, policyBlockedCount: 0 };
  }
  if (opportunistic && !db.shouldRunInactivitySweep(60)) {
    return { skipped: true, marketingSentCount: 0, policyBlockedCount: 0 };
  }

  sweepRunning = true;
  let marketingSentCount = 0;
  let policyBlockedCount = 0;

  try {
    db.markInactivitySweepRan();
    const { marketingCandidates, policyBlockCandidates } =
      db.getInactivityAutomationCandidates();

    for (const user of marketingCandidates.slice(0, maxPerRun)) {
      const displayName = user.display_name || user.username;
      const mailRes = await sendInactiveMarketingEmail({
        to: user.email,
        name: displayName,
        username: user.username,
      });
      if (mailRes.success) {
        db.markInactivityMarketingSent(
          user.id,
          mailRes.templateName,
          mailRes.subject,
          mailRes.mocked
        );
        marketingSentCount += 1;
      }
    }

    for (const user of policyBlockCandidates.slice(0, maxPerRun)) {
      const displayName = user.display_name || user.username;
      const reason =
        'Your account remained inactive after our reminder notices. Publishing privileges have been restricted under platform policy, though you can still log in.';
      const mailRes = await sendProfilePolicyBlockedEmail({
        to: user.email,
        name: displayName,
        username: user.username,
        reason,
      });
      const subject = `Policy Notice: Your TrafiLoop profile (@${user.username}) has been restricted due to inactivity`;
      db.applyInactivityPolicyBlock(user.id, subject, mailRes.mocked, reason);
      policyBlockedCount += 1;
    }

    return { marketingSentCount, policyBlockedCount };
  } finally {
    sweepRunning = false;
  }
}
