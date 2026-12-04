'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart3, Clock, Users, TrendingUp, ArrowRight, Search } from 'lucide-react';

export function TrafficEstimatorTool() {
  const [mode, setMode] = useState<'website' | 'seo'>('website');

  // Mode A: Website & Blog Traffic Calculator
  const [dailyVisits, setDailyVisits] = useState(150);
  const [avgPagesPerVisit, setAvgPagesPerVisit] = useState(1.8);
  const [avgDwellSec, setAvgDwellSec] = useState(45);
  const [estimatedCpcSaved, setEstimatedCpcSaved] = useState(0.35);

  // Mode B: Search / Keyword Traffic Estimator
  const [monthlySearchVol, setMonthlySearchVol] = useState(10000);
  const [expectedCtrPercent, setExpectedCtrPercent] = useState(8.5);
  const [seoPagesPerVisit, setSeoPagesPerVisit] = useState(2.2);
  const [adRpm, setAdRpm] = useState(6.0);

  const monthlyUniqueVisitors =
    mode === 'website'
      ? Math.round(dailyVisits * 30)
      : Math.round(monthlySearchVol * (expectedCtrPercent / 100));

  const monthlyPageviews =
    mode === 'website'
      ? Math.round(monthlyUniqueVisitors * avgPagesPerVisit)
      : Math.round(monthlyUniqueVisitors * seoPagesPerVisit);

  const monthlyEngagementHours = ((monthlyUniqueVisitors * avgDwellSec) / 3600).toFixed(1);
  const adBudgetEquivalent = (monthlyUniqueVisitors * estimatedCpcSaved).toFixed(0);
  const estimatedMonthlyAdRevenue = ((monthlyPageviews / 1000) * adRpm).toFixed(2);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Free Website Traffic Estimator &amp; Views Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculate monthly unique visitors, total website views, blog dwell hours, and estimated value.
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 text-xs font-bold self-start">
          <button
            type="button"
            onClick={() => setMode('website')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              mode === 'website'
                ? 'bg-brand text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Visitors &amp; Views</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('seo')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              mode === 'seo'
                ? 'bg-brand text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>SEO Traffic Estimator</span>
          </button>
        </div>
      </div>

      {mode === 'website' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="font-bold text-slate-700 dark:text-slate-300">Daily Unique Visitors</label>
              <input
                type="number"
                min={1}
                max={1000000}
                value={dailyVisits}
                onChange={(e) => setDailyVisits(Math.max(0, Number(e.target.value)))}
                className="w-24 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-right font-black text-brand tabular-nums"
              />
            </div>
            <input
              type="range"
              min={10}
              max={5000}
              step={10}
              value={Math.min(5000, dailyVisits)}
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
              max={300}
              step={15}
              value={avgDwellSec}
              onChange={(e) => setAvgDwellSec(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 dark:text-slate-300">Pages Viewed Per Visit</label>
              <span className="font-black text-indigo-600 dark:text-indigo-400">{avgPagesPerVisit.toFixed(1)} pages</span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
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
              max={5}
              step={0.05}
              value={estimatedCpcSaved}
              onChange={(e) => setEstimatedCpcSaved(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="font-bold text-slate-700 dark:text-slate-300">Monthly Search Volume</label>
              <input
                type="number"
                min={10}
                max={10000000}
                value={monthlySearchVol}
                onChange={(e) => setMonthlySearchVol(Math.max(0, Number(e.target.value)))}
                className="w-28 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-right font-black text-brand tabular-nums"
              />
            </div>
            <input
              type="range"
              min={500}
              max={100000}
              step={500}
              value={Math.min(100000, monthlySearchVol)}
              onChange={(e) => setMonthlySearchVol(Number(e.target.value))}
              className="w-full accent-brand cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 dark:text-slate-300">Expected Search CTR (%)</label>
              <span className="font-black text-emerald-600 dark:text-emerald-400">{expectedCtrPercent.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={35}
              step={0.5}
              value={expectedCtrPercent}
              onChange={(e) => setExpectedCtrPercent(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 dark:text-slate-300">Pages Per Session</label>
              <span className="font-black text-indigo-600 dark:text-indigo-400">{seoPagesPerVisit.toFixed(1)} pages</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.1}
              value={seoPagesPerVisit}
              onChange={(e) => setSeoPagesPerVisit(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 dark:text-slate-300">Estimated Display Ad RPM ($)</label>
              <span className="font-black text-amber-600 dark:text-amber-400">${adRpm.toFixed(2)} / 1k views</span>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              step={0.5}
              value={adRpm}
              onChange={(e) => setAdRpm(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Results Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-brand/10 border border-brand/20 text-center space-y-1">
          <Users className="w-4 h-4 text-brand mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
            Unique Visitors / Month
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {monthlyUniqueVisitors.toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-center space-y-1">
          <TrendingUp className="w-4 h-4 text-indigo-500 mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
            Website Views / Month
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {monthlyPageviews.toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
          <Clock className="w-4 h-4 text-emerald-500 mx-auto" />
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
            {mode === 'website' ? 'Human Dwell Hours' : 'Est. Daily Visitors'}
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
            {mode === 'website'
              ? `${monthlyEngagementHours}h`
              : Math.round(monthlyUniqueVisitors / 30).toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
            {mode === 'website' ? 'Ad Spend Equivalent' : 'Est. Ad Revenue / Mo'}
          </span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {mode === 'website'
              ? `$${Number(adBudgetEquivalent).toLocaleString()}/mo`
              : `$${estimatedMonthlyAdRevenue}`}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-white/5">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Ready to send real human visitors? Start your free 100-credit trial on TrafiLoop today.
        </p>
        <Link
          href="/register"
          className="px-5 py-2.5 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all inline-flex items-center gap-1.5 shrink-0"
        >
          <span>Start Free Traffic Trial</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
