'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { formatCoins } from '@/lib/utils';
import { ThemeToggle } from '../ui/ThemeToggle';
import {
  Coins,
  Lock,
  Flame,
  ShieldAlert,
  Menu,
  Globe,
  Bell,
} from 'lucide-react';

interface TopHUDProps {
  onToggleSidebar?: () => void;
  newCampaignCount?: number;
  newCreditCount?: number;
  newReciprocalCount?: number;
}

export function TopHUD({
  onToggleSidebar,
  newCampaignCount = 0,
  newCreditCount = 0,
  newReciprocalCount = 0,
}: TopHUDProps) {
  const { user, wallet } = useAuth();
  const notifTargetHref =
    newCreditCount > 0 ? '/app/watch' : newReciprocalCount > 0 ? '/app/views-for-views' : '/app/watch';

  return (
    <header className="sticky top-0 z-30 w-full h-14 sm:h-16 border-b border-slate-200 dark:border-obsidian-border bg-white/95 dark:bg-obsidian-canvas/95 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 transition-colors shadow-xs">
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 touch-manipulation shrink-0"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand Logo & Name (clearly visible on mobile when sidebar is collapsed) */}
        <Link href="/app" className="flex items-center gap-2 group min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-brand to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand/20 shrink-0">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight flex items-center truncate">
            TrafiLoop<span className="text-brand">.org</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-white/10">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Workspace:</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync Ready
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* New Campaign Notification Indicator: Red dot counter on mobile, sleek pill on desktop */}
        {newCampaignCount > 0 && (
          <Link
            href={notifTargetHref}
            title={`${newCampaignCount} new campaign(s) available to view`}
            className="relative flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/25 hover:bg-rose-500/20 transition-all touch-manipulation"
          >
            <div className="relative">
              <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500" />
              <span className="lg:hidden absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-white dark:ring-obsidian-canvas animate-pulse">
                {newCampaignCount > 99 ? '99+' : newCampaignCount}
              </span>
            </div>
            <span className="hidden lg:inline">
              {newCampaignCount} New Campaign{newCampaignCount > 1 ? 's' : ''}
            </span>
          </Link>
        )}

        {/* Email verification gate pill if unverified */}
        {user && !user.email_verified && (
          <Link
            href={`/verify-email?email=${encodeURIComponent(user.email || '')}`}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all touch-manipulation"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="sm:hidden">Verify</span>
            <span className="hidden sm:inline">Verify Email (+100)</span>
          </Link>
        )}

        {/* Coin Balance Counter */}
        <Link
          href="/app/watch"
          className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm touch-manipulation"
        >
          <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
          <div className="flex items-baseline gap-1">
            <span className="tabular-nums font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
              {formatCoins(wallet?.coin_balance || 0)}
            </span>
            <span className="hidden xs:inline sm:inline text-[10px] text-slate-500 dark:text-slate-400 font-bold">coins</span>
          </div>
        </Link>

        {/* Escrow Counter */}
        {wallet && wallet.escrow_balance > 0 && (
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border/80">
            <Lock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span className="tabular-nums font-bold text-xs text-indigo-700 dark:text-indigo-300">
              {formatCoins(wallet.escrow_balance)}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">escrow</span>
          </div>
        )}

        {/* Daily Streak Flame */}
        <Link
          href="/app/rewards"
          className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-600 dark:text-orange-400 hover:bg-orange-500/15 transition-all touch-manipulation"
        >
          <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500" />
          <span className="tabular-nums text-[11px] sm:text-xs font-extrabold">{user?.streak_count || 0}d</span>
        </Link>

        <ThemeToggle />
      </div>
    </header>
  );
}
