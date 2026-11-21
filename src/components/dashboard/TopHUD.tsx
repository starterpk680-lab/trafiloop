'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { formatCoins } from '@/lib/utils';
import { ThemeToggle } from '../ui/ThemeToggle';
import {
  Coins,
  Lock,
  Flame,
  ShieldAlert,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  Globe,
} from 'lucide-react';

interface TopHUDProps {
  onToggleSidebar?: () => void;
}

export function TopHUD({ onToggleSidebar }: TopHUDProps) {
  const { user, wallet, verifyEmail } = useAuth();
  const { success, error } = useToast();
  const [verifying, setVerifying] = useState(false);

  const handleInstantVerify = async () => {
    setVerifying(true);
    const res = await verifyEmail();
    setVerifying(false);
    if (res.success) {
      success('Email Verified!', `+${res.creditsAdded || 100} Starter Credits added to your balance.`);
    } else {
      error('Verification Error', res.error);
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full h-16 border-b border-slate-200 dark:border-obsidian-border bg-white/95 dark:bg-obsidian-canvas/95 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between transition-colors shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 touch-manipulation"
          aria-label="Toggle navigation drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand Logo & Name (clearly visible on mobile when sidebar is collapsed) */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand/20 group-hover:scale-105 transition-transform">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-0.5">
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

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Email verification gate pill if unverified */}
        {user && !user.email_verified && (
          <button
            onClick={handleInstantVerify}
            disabled={verifying}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all animate-pulse"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{verifying ? 'Verifying...' : 'Verify Real Email (+100 Free)'}</span>
          </button>
        )}

        {/* Coin Balance Counter */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm">
          <Coins className="w-4 h-4 text-amber-500 shrink-0" />
          <div className="flex items-baseline gap-1">
            <span className="tabular-nums font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
              {formatCoins(wallet?.coin_balance || 0)}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">coins</span>
          </div>
        </div>

        {/* Escrow Counter */}
        {wallet && wallet.escrow_balance > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border/80">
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
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-600 dark:text-orange-400 hover:bg-orange-500/15 transition-all"
        >
          <Flame className="w-4 h-4 text-orange-500 animate-bounce" />
          <span className="tabular-nums text-xs font-extrabold">Day {user?.streak_count || 0}</span>
        </Link>

        <ThemeToggle />
      </div>
    </header>
  );
}
