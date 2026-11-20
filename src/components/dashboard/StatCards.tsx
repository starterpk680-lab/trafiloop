'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { formatCoins } from '@/lib/utils';
import { Coins, Lock, ShieldCheck, Flame, ArrowUpRight } from 'lucide-react';

export function StatCards() {
  const { user, wallet } = useAuth();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Coin Balance Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 transition-all hover:border-brand/40 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Available Wallet</span>
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Coins className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="tabular-nums font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            {formatCoins(wallet?.coin_balance || 0)}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Free Credits & Earned Coins
          </p>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
          <Link
            href="/app/watch"
            className="text-xs font-bold text-brand hover:underline flex items-center gap-1"
          >
            <span>Earn More</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/app/rewards"
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
          >
            Claim Streaks
          </Link>
        </div>
      </div>

      {/* 2. Escrow Lock Balance Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 transition-all hover:border-indigo-500/40 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Escrow Locked</span>
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
            <Lock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="tabular-nums font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            {formatCoins(wallet?.escrow_balance || 0)}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Reserved for live campaign payouts</p>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
          <Link
            href="/app/campaigns"
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>Manage Escrow</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 3. Account Trust Score */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 transition-all hover:border-semantic-emerald/40 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Account Trust Score</span>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="tabular-nums font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight flex items-baseline gap-1">
            <span>{user?.trust_score || 100}</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Verified human browser behavior</p>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">100% Anti-Bounce Certified</span>
        </div>
      </div>

      {/* 4. Daily Streak Multiplier */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 transition-all hover:border-orange-500/40 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Daily Login Streak</span>
          <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
            <Flame className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="tabular-nums font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight flex items-baseline gap-1.5">
            <span>Day {user?.streak_count || 0}</span>
            <span className="text-xs font-bold text-orange-600 dark:text-orange-400">Active</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Up to +75 coin daily reward</p>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
          <Link
            href="/app/rewards"
            className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
          >
            <span>Claim Next Tier</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
