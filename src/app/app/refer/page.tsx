'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { APP_CONFIG } from '@/lib/constants';
import { Users2, Copy, Check, Gift, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';

export default function ReferAndEarnPage() {
  const { user } = useAuth();
  const { success } = useToast();
  const [copied, setCopied] = useState(false);
  const [linkOnlyCopied, setLinkOnlyCopied] = useState(false);

  const referralCode = user?.referral_code || 'TRAFIOFFICIAL';
  const referralLink = `${APP_CONFIG.domain}/register?ref=${referralCode}`;
  const fullInviteMessage = `🚀 Join me on TrafiLoop.org – Real Human Website Traffic & 1:1 Exchange!\nGet 100 Free Starter Credits instantly + real visitors with verified dwell time (15s to 180s) and zero bots. Google AdSense & Blogger safe.\n👉 Sign up with my invite link to get your bonus:\n${referralLink}`;

  const handleCopyInviteMessage = () => {
    navigator.clipboard.writeText(fullInviteMessage);
    setCopied(true);
    success('Invite Message Copied!', 'Invite message with site description and your referral link copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyLinkOnly = () => {
    navigator.clipboard.writeText(referralLink);
    setLinkOnlyCopied(true);
    success('Referral Link Copied!', 'Direct referral link copied to clipboard.');
    setTimeout(() => setLinkOnlyCopied(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Users2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Refer & Earn
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
          Two-stage verified referral attribution: Earn +50 coins for every friend who joins and completes 5 views.
        </p>
      </div>

      {/* Main Referral Link Card */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-white to-white dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="space-y-2">
          <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-wider bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/30 inline-block">
            Exclusive Creator Invitation Link
          </span>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">
            Give 100 Free Starter Credits, Earn +50 Verified Coins
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl font-medium">
            When your invitee confirms a real email and completes 5 verified views, both you and your friend unlock instant bonus credits atomically!
          </p>
        </div>

        {/* Copy Box */}
        <div className="space-y-3">
          {/* Rich Invite Message Preview */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Full Invite Message (Includes Brief Site Intro & Bonus Claim)</span>
              <span className="text-emerald-600 font-bold">Recommended for Social & WhatsApp</span>
            </div>
            <pre className="text-xs font-sans text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed select-all">
              {fullInviteMessage}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            {/* Primary: Copy Full Invite Message */}
            <button
              onClick={handleCopyInviteMessage}
              className={`w-full sm:flex-1 py-3 px-6 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 shadow-lg ${
                copied
                  ? 'bg-emerald-600 text-white shadow-emerald-700/30'
                  : 'bg-brand hover:bg-brand-hover text-white shadow-brand/20 hover:scale-[1.01]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Invite Message Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Invite Message + Link</span>
                </>
              )}
            </button>

            {/* Secondary: Copy Link Only */}
            <button
              onClick={handleCopyLinkOnly}
              className="w-full sm:w-auto py-3 px-5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-300 dark:border-white/15 bg-white dark:bg-obsidian-card hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
            >
              {linkOnlyCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-600">Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link Only</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 4 Funnel Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 space-y-1 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Referrals</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">0</div>
          <span className="text-[10px] text-slate-500 font-medium">Registered creators</span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 space-y-1 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">In Progress</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">0</div>
          <span className="text-[10px] text-slate-500 font-medium">Completing 5 views milestone</span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 space-y-1 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Rewarded Milestones</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">0</div>
          <span className="text-[10px] text-slate-500 font-medium">5/5 views satisfied</span>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 space-y-1 shadow-sm">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Coins Earned</span>
          <div className="text-2xl font-black text-brand tabular-nums">+0</div>
          <span className="text-[10px] text-slate-500 font-medium">Deposited to wallet</span>
        </div>
      </div>

      {/* Two-Stage Protection Details */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-4 text-xs shadow-sm">
        <h4 className="text-sm font-black text-slate-900 dark:text-white">How Two-Stage Referral Attribution Protects Creators</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700 dark:text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
            <span className="font-bold text-slate-900 dark:text-white">Stage 1: Real Email Verification</span>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Every invitee must register with a genuine non-disposable email. Disposable domains (Mailinator, 10MinuteMail, Yopmail) are blocked at the database level.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
            <span className="font-bold text-slate-900 dark:text-white">Stage 2: 5 Verified Views Gate</span>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              To prevent bot farming, bonus coins are locked until the referral completes 5 legitimate view sessions with active dwell-time verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
