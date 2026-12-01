'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart3, Clock, Users, TrendingUp, ArrowRight } from 'lucide-react';

export function TrafficEstimatorTool() {
  const [dailyVisits, setDailyVisits] = useState(150);
  const [avgPagesPerVisit, setAvgPagesPerVisit] = useState(1.8);
  const [avgDwellSec, setAvgDwellSec] = useState(45);
  const [estimatedCpcSaved, setEstimatedCpcSaved] = useState(0.35);

  const monthlyVisits = Math.round(dailyVisits * 30);
  const monthlyPageviews = Math.round(monthlyVisits * avgPagesPerVisit);
  const monthlyEngagementHours = ((monthlyVisits * avgDwellSec) / 3600).toFixed(1);
  const adBudgetEquivalent = (monthlyVisits * estimatedCpcSaved).toFixed(0);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Website Traffic &amp; Engagement Estimator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Estimate monthly pageviews, total visitor dwell hours, and equivalent paid-ad budget savings.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-700 dark:text-slate-300">Daily Website Visitors</label>
            <span className="font-black text-brand">{dailyVisits} / day</span>
          </div>
          <input
            type="range"
            min={20}
            max={2000}
            step={10}
            value={dailyVisits}
            onChange={(e) => setDailyVisits(Number(e.target.value))}
            className="w-full accent-brand cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-700 dark:text-slate-300">Average Stay Duration</label>
            <span className="font-black text-emerald-600 dark:text-emerald-400">{avgDwellSec}s / visit</span>
          </div>
          <input
            type="range"
            min={15}
            max={180}
            step={15}
            value={avgDwellSec}
            onChange={(e) => setAvgDwellSec(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-700 dark:text-slate-300">Pages Per Session</label>
            <span className="font-black text-indigo-600 dark:text-indigo-400">{avgPagesPerVisit.toFixed(1)} pages</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={0.1}
            value={avgPagesPerVisit}
            onChange={(e) => setAvgPagesPerVisit(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-bold text-slate-700 dark:text-slate-300">Benchmark Paid CPC ($)</label>
            <span className="font-black text-amber-600 dark:text-amber-400">${estimatedCpcSaved.toFixed(2)} / click</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={3}
            step={0.05}
            value={estimatedCpcSaved}
            onChange={(e) => setEstimatedCpcSaved(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-brand/10 border border-brand/20 text-center space-y-1">
          <Users className="w-4 h-4 text-brand mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">Monthly Visitors</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {monthlyVisits.toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-center space-y-1">
          <TrendingUp className="w-4 h-4 text-indigo-500 mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">Monthly Pageviews</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {monthlyPageviews.toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
          <Clock className="w-4 h-4 text-emerald-500 mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">Human Dwell Hours</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {monthlyEngagementHours}h
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">Est. Ad Spend Equivalent</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            ${Number(adBudgetEquivalent).toLocaleString()}/mo
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-white/5">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Want to start driving verified human visitors at zero ad spend? Claim 100 free starter credits today.
        </p>
        <Link
          href="/register"
          className="px-5 py-2.5 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all inline-flex items-center gap-1.5 shrink-0"
        >
          <span>Start Free Exchange</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
