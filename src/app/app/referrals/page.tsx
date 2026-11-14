'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Copy, 
  CheckCircle2, 
  Clock, 
  Coins, 
  Share2, 
  ShieldCheck, 
  Sparkles, 
  Check 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export default function ReferralsPage() {
  const { currentUser, referrals } = useApp();
  const [copied, setCopied] = useState(false);

  if (!currentUser) return null;

  const referralUrl = `https://trafiloop.org/?ref=${currentUser.referral_code}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const totalInvited = referrals.length;
  const pendingCount = referrals.filter((r) => r.status === 'pending_verification' || r.status === 'in_progress').length;
  const rewardedCount = referrals.filter((r) => r.status === 'rewarded').length;
  const totalEarned = rewardedCount * 50;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Users className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>Refer & Earn Engine</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Two-stage verified referral rewards: Earn +50 Credits for every creator you invite who verifies email and completes 5 exchange views.
          </p>
        </div>

        <div className="font-mono text-xs font-bold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 self-start md:self-auto">
          Reward: +50 Credits Per Qualified Referral
        </div>
      </div>

      {/* Shareable Link Box */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-neutral-500" />
              <span>Your Unique Referral Link</span>
            </h3>
            <p className="text-xs text-neutral-500">
              Share this link across Twitter, Reddit, developer Discords, or blogs.
            </p>
          </div>
          <span className="font-mono text-xs text-neutral-500">
            Code: <strong>{currentUser.referral_code}</strong>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            readOnly
            value={referralUrl}
            className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-neutral-900 dark:text-neutral-100 text-xs font-mono select-all focus:outline-hidden"
          />
          <button
            onClick={handleCopy}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Invite Link'}</span>
          </button>
        </div>
      </div>

      {/* Referral Funnel Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs text-neutral-500 font-semibold">Total Creators Invited</div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {totalInvited}
          </div>
          <p className="text-[10px] text-neutral-400">Registered via your code</p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs text-neutral-500 font-semibold">In Progress (Needs 5 Views)</div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {pendingCount}
          </div>
          <p className="text-[10px] text-neutral-400">Currently completing exchange</p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs text-neutral-500 font-semibold">Qualified & Rewarded</div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono">
            {rewardedCount}
          </div>
          <p className="text-[10px] text-neutral-400">Verified & payout released</p>
        </div>

        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-2">
          <div className="text-xs text-neutral-500 font-semibold">Total Referral Coins Earned</div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono flex items-center gap-1.5">
            <Coins className="w-5 h-5" />
            <span>{formatCoins(totalEarned)}</span>
          </div>
          <p className="text-[10px] text-neutral-400">Credited to wallet ledger</p>
        </div>
      </div>

      {/* Two-Stage Verified Process Card */}
      <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-3">
        <h3 className="font-extrabold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-neutral-500" />
          <span>Anti-Abuse Two-Stage Release Protocol</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-neutral-500">
          <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 space-y-1">
            <div className="font-bold text-neutral-800 dark:text-neutral-200">Stage 1: Real Email Verification</div>
            <p>Invited user must confirm a non-disposable, permanent email address (disposable domains are blocked at the database trigger layer).</p>
          </div>
          <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 space-y-1">
            <div className="font-bold text-neutral-800 dark:text-neutral-200">Stage 2: 5 Verified Exchange Dwells</div>
            <p>Invited user must complete at least 5 verified exchange dwells in any platform silo to prove genuine human activity before coins release.</p>
          </div>
        </div>
      </div>

      {/* Referrals History Table */}
      <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-3">
        <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
          Invited Creator Directory
        </h3>

        {referrals.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500">
            No referral invitations recorded yet. Share your link above to begin earning!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-mono">
                  <th className="py-2.5 px-3">Invited User</th>
                  <th className="py-2.5 px-3">Views Completed</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Payout</th>
                  <th className="py-2.5 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800/60">
                {referrals.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30">
                    <td className="py-3 px-3 font-semibold text-neutral-900 dark:text-neutral-100">
                      @{r.referred_username || 'member'}
                    </td>
                    <td className="py-3 px-3 font-mono">
                      {r.verified_views_completed} / 5 views
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                        r.status === 'rewarded'
                          ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                          : 'bg-neutral-200/70 dark:bg-neutral-800 text-neutral-500'
                      }`}>
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-neutral-900 dark:text-neutral-100">
                      +{r.reward_amount} c
                    </td>
                    <td className="py-3 px-3 text-neutral-500 font-mono text-[11px]">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
