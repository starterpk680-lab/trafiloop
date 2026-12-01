import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { STREAK_REWARDS } from '@/lib/constants';
import { Gift, Flame, Users2, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Traffic Credits, Daily Streaks & Referral Rewards — TrafiLoop',
  description:
    'Claim 100 free starter credits upon email verification to get free website hits, escalating daily login streaks up to +75 coins, and two-stage referral bonuses.',
  keywords: [
    'free traffic credits',
    'free website visitors coins',
    'get free website hits',
    'increase website visitors free',
    'free website traffic',
    'daily streak rewards traffic exchange',
    'referral traffic exchange',
    'trafiloop free credits',
  ],
  alternates: {
    canonical: 'https://trafiloop.org/free-credits',
  },
};

export default function FreeCreditsPillarPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 text-xs font-bold">
            <Gift className="w-4 h-4" />
            <span>TrafiLoop Rewards Economy</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Free Traffic Credits, Daily Streaks & Referral Rewards
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            We believe creators should never be forced to pay to get their first hundred verified visitors. Explore all the ways to earn platform coins at zero financial cost.
          </p>
        </div>

        {/* 1. Welcome Bonus Spotlight */}
        <div className="rounded-3xl border border-brand/40 bg-gradient-to-br from-brand/10 via-white to-white dark:via-obsidian-card dark:to-obsidian-canvas p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-brand/20 text-brand-dark dark:text-brand-light text-xs font-black border border-brand/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Welcome Unlock</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">100 Free Starter Credits</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              Deposited atomically into your coin wallet the moment you verify a legitimate, non-disposable email address. Launch your first website, YouTube, Instagram, or TikTok campaign immediately.
            </p>
          </div>

          <Link
            href="/register"
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] shrink-0"
          >
            <span>Claim 100 Free Credits</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2. Escalating Daily Streak Matrix */}
        <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className="font-black text-lg text-slate-900 dark:text-white">7-Day Escalating Login Multiplier</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Check into your workspace daily to build your claim multiplier. Missing a day resets the counter to Day 1.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {STREAK_REWARDS.map((reward) => (
              <div
                key={reward.day}
                className="p-4 rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas text-center space-y-1 shadow-xs"
              >
                <span className="text-[11px] font-bold text-slate-500">Day {reward.day}</span>
                <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  +{reward.credits}
                </div>
                <span className="text-[10px] text-slate-500 font-medium">{reward.label}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
