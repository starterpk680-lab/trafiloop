'use client';

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Flame, 
  Coins, 
  Gift, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Trophy, 
  ShieldCheck, 
  ArrowRight 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export default function RewardsToEarnPage() {
  const { currentUser, claimDailyStreak, confirmUserEmail } = useApp();
  const [claimFeedback, setClaimFeedback] = useState<string | null>(null);

  if (!currentUser) return null;

  const handleClaim = () => {
    const res = claimDailyStreak();
    if (res.success) {
      setClaimFeedback(`Success! +${res.bonusCoins} credits added to your wallet. Streak: ${res.streakCount} days.`);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {
        // fallback
      }
    } else {
      setClaimFeedback(res.error || 'Failed to claim daily streak.');
    }
  };

  const streakCount = currentUser.streak_count || 0;
  const currentDayInCycle = ((streakCount - 1) % 7) + 1;

  // 7-Day calendar configuration
  const DAYS = [
    { day: 1, reward: 10, label: 'Day 1' },
    { day: 2, reward: 15, label: 'Day 2' },
    { day: 3, reward: 20, label: 'Day 3' },
    { day: 4, reward: 25, label: 'Day 4' },
    { day: 5, reward: 30, label: 'Day 5' },
    { day: 6, reward: 40, label: 'Day 6' },
    { day: 7, reward: 100, label: 'Day 7 Chest', isChest: true },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Flame className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>Rewards & Bonus Hub</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Maintain consecutive daily login streaks, hit engagement milestones, and claim platform bonus credits.
          </p>
        </div>

        <button
          onClick={handleClaim}
          className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all shadow-sm flex items-center gap-2 self-start md:self-auto"
        >
          <Gift className="w-4 h-4" />
          <span>Claim Today's Streak Reward</span>
        </button>
      </div>

      {claimFeedback && (
        <div className="p-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-xs text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
          <span>{claimFeedback}</span>
          <button onClick={() => setClaimFeedback(null)} className="font-mono text-xs">✕</button>
        </div>
      )}

      {/* 7-Day Streak Calendar */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-neutral-500" />
              <span>Consecutive 7-Day Check-in Streak</span>
            </h3>
            <p className="text-xs text-neutral-500">
              Check in once every 24 hours. Missing more than 48 hours resets streak to Day 1.
            </p>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 self-start sm:self-auto">
            Current Streak: {streakCount} Days Active
          </div>
        </div>

        {/* 7-Day Blocks */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {DAYS.map((item) => {
            const isCompleted = streakCount > 0 && item.day <= currentDayInCycle;
            const isCurrent = item.day === currentDayInCycle;

            return (
              <div
                key={item.day}
                className={`p-4 rounded-xl border text-center space-y-2 transition-all ${
                  isCompleted
                    ? 'border-neutral-300 dark:border-neutral-700 bg-neutral-200/60 dark:bg-neutral-800/60 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 text-neutral-500'
                } ${isCurrent ? 'ring-2 ring-neutral-400 dark:ring-neutral-600' : ''}`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wider">
                  {item.label}
                </div>

                <div className="py-1">
                  {item.isChest ? (
                    <div className="w-9 h-9 mx-auto rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-neutral-700 dark:text-neutral-300" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 mx-auto rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
                      <Coins className="w-5 h-5 text-neutral-700 dark:text-neutral-300" />
                    </div>
                  )}
                </div>

                <div className="font-mono font-bold text-xs">
                  +{item.reward} c
                </div>

                <div className="text-[10px]">
                  {isCompleted ? (
                    <span className="flex items-center justify-center gap-1 font-semibold text-neutral-700 dark:text-neutral-300">
                      <CheckCircle2 className="w-3 h-3" />
                      Claimed
                    </span>
                  ) : (
                    <span>Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity Milestones & Quests */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* New User Welcome Bonus Status */}
        <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-neutral-500" />
              <span>New User Starter Pack</span>
            </h3>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
              100 Credits
            </span>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed">
            Every newly registered creator on TrafiLoop receives 100 free credits to immediately seed their first website or video campaigns upon real email verification.
          </p>

          <div className="pt-2">
            {currentUser.welcome_bonus_claimed ? (
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 bg-neutral-200/50 dark:bg-neutral-800/50 p-3 rounded-xl border border-neutral-300 dark:border-neutral-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Welcome Bonus Claimed (+100 Credits Added)</span>
              </div>
            ) : (
              <button
                onClick={() => confirmUserEmail(currentUser.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
              >
                <span>Verify Real Email & Unlock 100 Credits</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Quality Dwell Milestone */}
        <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-neutral-500" />
              <span>Trust & Integrity Shield</span>
            </h3>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
              {currentUser.trust_score}/100 Trust
            </span>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed">
            Maintain high active tab dwell time and zero policy violations. Creators with 95+ trust score receive priority rotation placement in all 4 platform channels.
          </p>

          <div className="flex items-center gap-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 bg-neutral-200/50 dark:bg-neutral-800/50 p-3 rounded-xl border border-neutral-300 dark:border-neutral-700">
            <CheckCircle2 className="w-4 h-4" />
            <span>Priority Queue Placement Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
