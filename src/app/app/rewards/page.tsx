'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { STREAK_REWARDS } from '@/lib/constants';
import confetti from 'canvas-confetti';
import {
  Gift,
  Flame,
  CheckCircle2,
  Lock,
  Sparkles,
  ShieldCheck,
  Coins,
  ArrowRight,
  Clock,
  Compass,
  Trophy,
} from 'lucide-react';

interface QuestStatus {
  target: number;
  completedToday: number;
  rewardCredits: number;
  isUnlocked: boolean;
  isClaimed: boolean;
}

export default function RewardsToEarnPage() {
  const { user, wallet, claimWelcomeBonus, claimDailyStreak, verifyEmail, refreshUser } = useAuth();
  const { success, error: toastError, warning } = useToast();

  const [claimingBonus, setClaimingBonus] = useState(false);
  const [claimingStreak, setClaimingStreak] = useState(false);
  const [claimingQuest, setClaimingQuest] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [quest, setQuest] = useState<QuestStatus>({
    target: 20,
    completedToday: 0,
    rewardCredits: 25,
    isUnlocked: false,
    isClaimed: false,
  });

  const loadQuestStatus = async () => {
    try {
      const res = await fetch('/api/rewards/quest');
      if (res.ok) {
        const data = await res.json();
        if (data.quest) {
          setQuest(data.quest);
        }
      }
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadQuestStatus();
  }, []);

  const handleClaimWelcomeBonus = async () => {
    if (!user?.email_verified) {
      setVerifying(true);
      const res = await verifyEmail();
      setVerifying(false);
      if (res.success) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        success('100 Free Credits Claimed!', 'Your real-email has been verified and 100 credits deposited.');
      } else {
        toastError('Verification Failed', res.error);
      }
      return;
    }

    setClaimingBonus(true);
    const res = await claimWelcomeBonus();
    setClaimingBonus(false);

    if (res.success) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      success('Starter Credits Unlocked!', `+${res.credits} credits added to your coin wallet.`);
    } else {
      toastError('Claim Error', res.error);
    }
  };

  const handleClaimStreak = async () => {
    setClaimingStreak(true);
    const res = await claimDailyStreak();
    setClaimingStreak(false);

    if (res.success) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#EF4444', '#10B981'],
      });
      success(`Day ${res.streakDay} Streak Claimed!`, `+${res.reward} Credits deposited.`);
    } else {
      warning('Streak Notification', res.error);
    }
  };

  const handleClaimDailyQuest = async () => {
    setClaimingQuest(true);
    try {
      const res = await fetch('/api/rewards/quest', { method: 'POST' });
      const data = await res.json();
      setClaimingQuest(false);

      if (res.ok && data.success) {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0EA5E9', '#6366F1', '#10B981'],
        });
        success('Daily Quest Completed!', `+${data.rewardCredits} Bonus Credits deposited into your wallet.`);
        setQuest((prev) => ({ ...prev, isClaimed: true, isUnlocked: false }));
        refreshUser();
      } else {
        toastError('Quest Claim Error', data.error || 'Failed to claim daily quest bonus');
      }
    } catch {
      setClaimingQuest(false);
      toastError('Network Error', 'Could not complete quest claim');
    }
  };

  const currentStreak = user?.streak_count || 0;
  const questProgressPercent = Math.min(100, Math.round((quest.completedToday / quest.target) * 100));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Gift className="w-5 h-5 text-brand" />
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Rewards to Earn
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
          Atomic starter bonuses, daily surf quests, escalating 7-day login streaks, and activity milestones.
        </p>
      </div>

      {/* 1. Daily Surf Quest Card (Retention & Marketplace Liquidity Engine) */}
      <div className="rounded-3xl border border-sky-200 dark:border-sky-500/30 bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/40 dark:from-sky-950/20 dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-xl transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-bold border border-sky-500/20">
              <Compass className="w-3.5 h-3.5" />
              <span>Daily Surf Quest</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2 pt-1">
              <span>Complete 20 Views Today</span>
              <span className="text-xs font-black text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/20 px-2.5 py-1 rounded-xl">
                +25 Bonus Credits
              </span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl font-medium leading-relaxed">
              Maintain active marketplace liquidity. Browse 20 verified campaigns across website or social queues in a 24-hour cycle to unlock your daily bonus.
            </p>
          </div>

          <div className="shrink-0">
            {quest.isClaimed ? (
              <div className="px-6 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>+25 Credits Claimed Today</span>
              </div>
            ) : quest.isUnlocked ? (
              <button
                onClick={handleClaimDailyQuest}
                disabled={claimingQuest}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl text-xs font-extrabold bg-sky-500 hover:bg-sky-600 text-white shadow-xl shadow-sky-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] animate-bounce"
              >
                <Trophy className="w-4 h-4" />
                <span>{claimingQuest ? 'Depositing Bonus...' : 'Claim +25 Bonus Credits!'}</span>
              </button>
            ) : (
              <Link
                href="/app/watch"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Browse Queue ({quest.target - quest.completedToday} left)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Live Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 dark:text-slate-300">
              Today&apos;s Progress: <span className="text-brand font-black">{quest.completedToday}</span> / {quest.target} Verified Views
            </span>
            <span className="text-sky-600 dark:text-sky-400 font-mono font-black">{questProgressPercent}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-500"
              style={{ width: `${questProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. New User Welcome Bonus Card */}
      <div className="rounded-3xl border border-indigo-200 dark:border-brand/40 bg-gradient-to-br from-indigo-50/70 via-white to-white dark:from-brand/15 dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-xl transition-colors">
        <div className="space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-bold border border-brand/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Creator Welcome Package</span>
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            100 Free Starter Credits
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-md font-medium">
            Unlocked atomically upon confirmation of a non-disposable email address. Instant coin balance to launch your first traffic campaign.
          </p>

          <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-semantic-emerald" /> Anti-Spam Gate
            </span>
            <span className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" /> Non-Expiring
            </span>
          </div>
        </div>

        <div className="shrink-0 w-full sm:w-auto">
          {user?.welcome_bonus_claimed ? (
            <div className="px-6 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>100 Credits Claimed</span>
            </div>
          ) : (
            <button
              onClick={handleClaimWelcomeBonus}
              disabled={claimingBonus || verifying}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <Gift className="w-4 h-4" />
              <span>
                {verifying
                  ? 'Verifying Email...'
                  : claimingBonus
                  ? 'Depositing...'
                  : user?.email_verified
                  ? 'Claim 100 Credits'
                  : 'Verify Real Email & Claim'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Daily Login Streak Board */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-none transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">7-Day Daily Login Streak</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              Check in daily within the 24-hour window to keep your streak alive and escalate coin rewards.
            </p>
          </div>

          <button
            onClick={handleClaimStreak}
            disabled={claimingStreak}
            className="px-6 py-3 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-950/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
          >
            <Flame className="w-4 h-4" />
            <span>{claimingStreak ? 'Checking In...' : 'Claim Today\'s Streak'}</span>
          </button>
        </div>

        {/* 7-Day Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {STREAK_REWARDS.map((tier) => {
            const isCompleted = currentStreak >= tier.day;
            const isCurrent = currentStreak + 1 === tier.day;

            return (
              <div
                key={tier.day}
                className={`relative rounded-2xl border p-4 text-center space-y-2 transition-all ${
                  isCompleted
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : isCurrent
                    ? 'border-orange-500/50 bg-orange-500/10 text-orange-700 dark:text-orange-300 shadow-md animate-pulse'
                    : 'border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center justify-center">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {tier.label}
                    </span>
                  )}
                </div>

                <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
                  +{tier.credits}
                </div>

                <div className="text-[10px] font-bold">Coins</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Activity Milestones */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm dark:shadow-none transition-colors">
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Trust & Engagement Milestones</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Anti-Bounce Certified</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Maintained 100% active-tab dwell verification with zero window bounce violations.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Verified Contributor</span>
              <CheckCircle2 className="w-4 h-4 text-brand" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Completed 5+ verified exchange sessions across website and social platform queues.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">Referral Ambassador</span>
              <CheckCircle2 className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Eligible for +50 coins per verified invitee completing 5 views.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
