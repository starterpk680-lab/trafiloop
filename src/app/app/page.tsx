'use client';

import React from 'react';
import Link from 'next/link';
import { 
  PlayCircle, 
  Repeat, 
  Megaphone, 
  Flame, 
  ArrowUpRight, 
  Coins, 
  ShieldCheck, 
  Clock, 
  Activity 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins, formatSeconds } from '@/lib/utils';
import { ActivityChart } from '@/components/charts/activity-chart';
import { PlatformDistribution } from '@/components/charts/platform-distribution';
import { RetentionGauge } from '@/components/charts/retention-gauge';
import { SkeletonCard, SkeletonTable } from '@/components/skeleton-loader';

export default function OverviewPage() {
  const { currentUser, wallet, campaigns, creditLedger, isLoaded } = useApp();

  if (!isLoaded || !currentUser) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <SkeletonTable />
      </div>
    );
  }

  const userCampaigns = campaigns.filter((c) => c.creator_id === currentUser.id);
  const activeCount = userCampaigns.filter((c) => c.status === 'active').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner / Welcome Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100">
            Welcome back, {currentUser.display_name}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Exchange real traffic & social engagement across strictly isolated platform queues.
          </p>
        </div>

        {/* Quick Launch Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/app/watch"
            className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Watch to Earn</span>
          </Link>

          <Link
            href="/app/reciprocal"
            className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 font-bold text-xs text-neutral-900 dark:text-neutral-100 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
          >
            <Repeat className="w-4 h-4 text-neutral-500" />
            <span>1:1 Reciprocal Loop</span>
          </Link>

          <Link
            href="/app/campaigns"
            className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 font-bold text-xs text-neutral-900 dark:text-neutral-100 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
          >
            <Megaphone className="w-4 h-4 text-neutral-500" />
            <span>Launch Campaign</span>
          </Link>
        </div>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Wallet Balance */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="font-semibold flex items-center gap-1.5">
              <Coins className="w-4 h-4" />
              Available Credits
            </span>
            <span className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
              Active
            </span>
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono tracking-tight">
            {formatCoins(wallet?.coin_balance || 0)}
          </div>
          <div className="text-xs text-neutral-500 flex items-center justify-between pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
            <span>Locked in Escrow:</span>
            <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
              {formatCoins(wallet?.escrow_balance || 0)}
            </span>
          </div>
        </div>

        {/* Daily Streak */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="font-semibold flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              Daily Check-in
            </span>
            <span className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
              Streak
            </span>
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono tracking-tight flex items-baseline gap-1">
            {currentUser.streak_count}
            <span className="text-xs font-normal text-neutral-500">days active</span>
          </div>
          <div className="text-xs text-neutral-500 flex items-center justify-between pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
            <span>Day 7 Chest Bonus:</span>
            <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
              +100 Credits
            </span>
          </div>
        </div>

        {/* Trust Score */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Account Trust
            </span>
            <span className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
              Verified
            </span>
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono tracking-tight flex items-baseline gap-1">
            {currentUser.trust_score}
            <span className="text-xs font-normal text-neutral-500">/ 100</span>
          </div>
          <div className="text-xs text-neutral-500 flex items-center justify-between pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
            <span>Dwell Compliance:</span>
            <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
              100% Active Focus
            </span>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="font-semibold flex items-center gap-1.5">
              <Activity className="w-4 h-4" />
              My Live Campaigns
            </span>
            <span className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
              Delivery
            </span>
          </div>
          <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 font-mono tracking-tight">
            {activeCount}
            <span className="text-xs font-normal text-neutral-500 ml-1">in rotation</span>
          </div>
          <div className="text-xs text-neutral-500 flex items-center justify-between pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
            <span>Total Listings:</span>
            <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
              {userCampaigns.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Grid (Section 4.C) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChart />
        </div>
        <div>
          <PlatformDistribution />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <RetentionGauge />
        </div>

        {/* Immutable Credit Ledger Recent Transactions */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
                Recent Ledger Audit Trail
              </h3>
              <p className="text-xs text-neutral-500">
                Atomic credit ledger tracking verified earnings, escrows, and streak rewards
              </p>
            </div>
            <Link
              href="/app/profile"
              className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-mono">
                  <th className="py-2 px-2">Type</th>
                  <th className="py-2 px-2">Amount</th>
                  <th className="py-2 px-2">Balance After</th>
                  <th className="py-2 px-2">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800/60">
                {creditLedger.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30">
                    <td className="py-2.5 px-2">
                      <span className="font-semibold uppercase tracking-wider font-mono text-[10px] px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                        {item.transaction_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono font-bold">
                      <span className={item.amount > 0 ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'}>
                        {item.amount > 0 ? `+${item.amount}` : item.amount}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-neutral-600 dark:text-neutral-400">
                      {item.balance_after} c
                    </td>
                    <td className="py-2.5 px-2 text-neutral-500 font-mono text-[11px]">
                      {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
