'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  TrendingUp,
  ShieldCheck,
  Zap,
  Repeat,
  Coins,
  ArrowRight,
  Sparkles,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

export function TrafficRoiCalculator() {
  const [dailyVisitors, setDailyVisitors] = useState<number>(100);
  const [dwellSec, setDwellSec] = useState<number>(45);

  const monthlyVisitors = dailyVisitors * 30;
  const totalMonthlyMinutes = Math.round((monthlyVisitors * dwellSec) / 60);
  const totalMonthlyHours = (totalMonthlyMinutes / 60).toFixed(1);

  // Projected bounce rate reduction based on dwell duration
  let projectedBounceRate = '18%';
  if (dwellSec <= 15) projectedBounceRate = '32%';
  else if (dwellSec <= 30) projectedBounceRate = '22%';
  else if (dwellSec <= 60) projectedBounceRate = '16%';
  else projectedBounceRate = '12%';

  return (
    <div className="w-full max-w-4xl mx-auto rounded-3xl border border-sky-200 dark:border-sky-500/30 bg-gradient-to-br from-sky-50/50 via-white to-white dark:from-sky-950/20 dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-8 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-xs font-bold">
            <BarChart3 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Interactive Webmaster Dwell Calculator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Calculate Your Organic SEO & Retention Impact
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
            Google AdSense Safe
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border border-indigo-500/30">
            1:1 Zero-Coin & Credit Modes
          </span>
        </div>
      </div>

      {/* Sliders / Interactive Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Visitors Slider */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Desired Daily Visitors
            </label>
            <span className="text-sm font-black text-brand px-3 py-1 rounded-xl bg-brand/10 border border-brand/20">
              {dailyVisitors} visitors/day
            </span>
          </div>

          <input
            type="range"
            min={25}
            max={500}
            step={25}
            value={dailyVisitors}
            onChange={(e) => setDailyVisitors(Number(e.target.value))}
            className="w-full accent-brand cursor-pointer"
          />

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>25 / day</span>
            <span>250 / day</span>
            <span>500 / day</span>
          </div>
        </div>

        {/* Dwell Duration Selector */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Mandatory Dwell Stay Duration
            </label>
            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              {dwellSec} seconds/visit
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[15, 30, 45, 60, 120].map((dur) => (
              <button
                key={dur}
                type="button"
                onClick={() => setDwellSec(dur)}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  dwellSec === dur
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                    : 'bg-white dark:bg-obsidian-card text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-emerald-500/40'
                }`}
              >
                {dur}s
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Visitor window focus is verified every 5s via rolling cryptographic server heartbeats.
          </p>
        </div>
      </div>

      {/* Result Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border text-center space-y-1 shadow-sm">
          <div className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">
            {monthlyVisitors.toLocaleString()}
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Verified Monthly Visitors</div>
          <div className="text-[11px] text-slate-400">100% real human browsers</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border text-center space-y-1 shadow-sm">
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {totalMonthlyHours} hrs
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Total Monthly Dwell Time</div>
          <div className="text-[11px] text-slate-400">{totalMonthlyMinutes.toLocaleString()} engaged minutes</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border text-center space-y-1 shadow-sm">
          <div className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-sky-400">
            &lt; {projectedBounceRate}
          </div>
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Target Bounce Rate (GA4)</div>
          <div className="text-[11px] text-slate-400">vs ~85% on generic bot farms</div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="text-xs text-slate-600 dark:text-slate-300 font-medium space-y-1">
          <p className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Dual Delivery Modes Available:</span>
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Use the <strong>1:1 Reciprocal Loop</strong> for 100% free zero-coin exchange, or fund with <strong>Credit Campaigns</strong> for instant velocity.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            href="/register"
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand/25 hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Claim 100 Free Starter Credits</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
