'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Flame, 
  Coins, 
  ShieldCheck, 
  AlertTriangle, 
  User, 
  CheckCircle2, 
  Sparkles,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export function UserHeader() {
  const { 
    currentUser, 
    wallet, 
    profiles, 
    switchUser, 
    confirmUserEmail, 
    claimDailyStreak 
  } = useApp();

  const [isSwitchOpen, setIsSwitchOpen] = useState(false);
  const [streakClaimMessage, setStreakClaimMessage] = useState<string | null>(null);

  if (!currentUser) return null;

  const handleClaimStreak = () => {
    const res = claimDailyStreak();
    if (res.success) {
      setStreakClaimMessage(`+${res.bonusCoins} credits claimed! Streak: ${res.streakCount} days`);
      setTimeout(() => setStreakClaimMessage(null), 4000);
    } else {
      setStreakClaimMessage(res.error || 'Unable to claim streak today.');
      setTimeout(() => setStreakClaimMessage(null), 4000);
    }
  };

  const handleVerifyEmail = () => {
    const res = confirmUserEmail(currentUser.id);
    if (res.success) {
      alert(`🎉 Real email verified! You have received +${res.bonusCoins} Starter Credits.`);
    } else {
      alert(res.error || 'Failed to verify email.');
    }
  };

  return (
    <div className="w-full flex flex-col border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/80 backdrop-blur-sm sticky top-0 z-20">
      {/* Unverified Email Warning Banner (Step 2 Mandatory Gate) */}
      {!currentUser.welcome_bonus_claimed && (
        <div className="w-full bg-neutral-900 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Verification Gate Active:</strong> Email <code>{currentUser.email}</code> is pending confirmation. Unverified users cannot launch campaigns or join queues.
            </span>
          </div>
          <button
            onClick={handleVerifyEmail}
            className="px-3 py-1 rounded bg-neutral-100 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100 font-bold text-xs hover:opacity-90 transition-opacity flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Verify & Unlock 100 Starter Credits</span>
          </button>
        </div>
      )}

      {/* Main Header Bar */}
      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: User Breadcrumb & Trust Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <img
              src={currentUser.avatar_url || `https://api.dicebear.com/7.x/identicon/svg?seed=${currentUser.username}`}
              alt={currentUser.username}
              className="w-9 h-9 rounded-full border border-neutral-300 dark:border-neutral-700 object-cover bg-neutral-200 dark:bg-neutral-800"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
                  {currentUser.display_name}
                </span>
                <span className="text-xs text-neutral-500 font-mono">
                  @{currentUser.username}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-neutral-600 dark:text-neutral-400" />
                  Trust: <strong>{currentUser.trust_score}/100</strong>
                </span>
                <span>•</span>
                <span>{currentUser.role === 'admin' ? '🛡️ Admin' : 'Creator Account'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Streak, Wallet & Dev Switcher */}
        <div className="flex items-center gap-3">
          {/* Daily Streak Trigger */}
          <button
            onClick={handleClaimStreak}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors"
            title="Claim consecutive daily check-in reward"
          >
            <Flame className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            <span>{currentUser.streak_count} Day Streak</span>
          </button>

          {/* Wallet Balance Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200/80 dark:bg-neutral-800/80 text-xs font-bold text-neutral-900 dark:text-neutral-100">
            <Coins className="w-4 h-4" />
            <span>{formatCoins(wallet?.coin_balance || 0)}</span>
          </div>

          {/* Account Switcher Dropdown (Seamless multi-user testing) */}
          <div className="relative">
            <button
              onClick={() => setIsSwitchOpen(!isSwitchOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              <span>Switch Demo Account</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {isSwitchOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 shadow-xl py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  Select User Context
                </div>
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      switchUser(p.id);
                      setIsSwitchOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-neutral-200/60 dark:hover:bg-neutral-800 ${
                      p.id === currentUser.id ? 'font-bold bg-neutral-100 dark:bg-neutral-800/50' : ''
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-neutral-900 dark:text-neutral-100">{p.display_name}</span>
                      <span className="text-[10px] text-neutral-500 font-mono">@{p.username} {p.role === 'admin' ? '(Admin)' : ''}</span>
                    </div>
                    {p.id === currentUser.id && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-neutral-900 dark:text-neutral-100" />
                    )}
                  </button>
                ))}
                <div className="border-t border-neutral-200 dark:border-neutral-800 mt-1 pt-1">
                  <Link
                    href="/login?mode=signup"
                    onClick={() => setIsSwitchOpen(false)}
                    className="block px-3 py-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[11px]"
                  >
                    + Register New Real User
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Streak Alert Toast */}
      {streakClaimMessage && (
        <div className="bg-neutral-200 dark:bg-neutral-800 border-t border-neutral-300 dark:border-neutral-700 px-4 py-1.5 text-xs text-neutral-800 dark:text-neutral-200 flex items-center justify-between">
          <span>{streakClaimMessage}</span>
          <button onClick={() => setStreakClaimMessage(null)} className="font-mono text-xs">✕</button>
        </div>
      )}
    </div>
  );
}
