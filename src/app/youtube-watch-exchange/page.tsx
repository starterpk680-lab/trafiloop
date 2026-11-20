import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Youtube, Clock, ShieldCheck, ArrowRight, Heart, UserPlus, Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'YouTube Watch-Time & Engagement Exchange — High Retention Loops',
  description:
    'Grow organic YouTube watch-time, verified likes, and channel subscribers through 3-stage sequential action gating and anti-undo clawback protection.',
  keywords: [
    'youtube watch exchange',
    'youtube watch time loop',
    'free youtube views',
    'youtube subscriber exchange',
    'retention views youtube',
  ],
};

export default function YouTubeExchangePillarPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-500 border border-rose-200 dark:border-rose-500/30 text-xs font-bold">
            <Youtube className="w-4 h-4" />
            <span>Dedicated YouTube Channel (YouTube ↔ YouTube)</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            High-Retention YouTube Watch-Time & Engagement Loops
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Boost your YouTube algorithm reach with authentic human watch sessions. Enforced with sequential watch-before-engage locks so viewers cannot hit Like or Subscribe until mandatory seconds have elapsed.
          </p>
        </div>

        {/* 3-Stage State Machine Breakdown */}
        <div className="rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-500/10 via-white to-white dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-6 shadow-xl">
          <h3 className="font-black text-lg text-slate-900 dark:text-white">The 3-Stage Sequential State Machine</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold">
                <Lock className="w-4 h-4" />
                <span>Stage 1: Watching</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Viewer must maintain playback and active window focus for the creator&apos;s required watch duration (e.g. 45s). Like and Subscribe triggers remain strictly locked.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-brand-dark dark:text-brand-light font-bold">
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Stage 2: Engage Unlocked</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Once the server confirms the required seconds have ticked down, the Like or Subscribe action smoothly unlocks for authentic user interaction.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Stage 3: Verified Payout</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Cryptographic session nonce is submitted to release escrowed credits or credit the reciprocal slot. Anti-undo clawbacks safeguard creators against later un-subscribing.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              href="/app/watch?platform=youtube"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white flex items-center justify-center gap-2 shadow-md shadow-brand/20 transition-all"
            >
              <span>Browse YouTube Watch Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
