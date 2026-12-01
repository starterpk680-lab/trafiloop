'use client';

import React, { useState } from 'react';
import { Calculator, MousePointerClick, DollarSign, Percent } from 'lucide-react';

export function AdMetricsCalculators() {
  // CPM state
  const [cpmCost, setCpmCost] = useState<string>('50');
  const [cpmImpressions, setCpmImpressions] = useState<string>('25000');

  // CPC state
  const [cpcSpend, setCpcSpend] = useState<string>('120');
  const [cpcClicks, setCpcClicks] = useState<string>('300');

  // CTR state
  const [ctrClicks, setCtrClicks] = useState<string>('450');
  const [ctrImpressions, setCtrImpressions] = useState<string>('15000');

  const parsedCpm =
    Number(cpmImpressions) > 0 ? ((Number(cpmCost) / Number(cpmImpressions)) * 1000).toFixed(2) : '0.00';

  const parsedCpc =
    Number(cpcClicks) > 0 ? (Number(cpcSpend) / Number(cpcClicks)).toFixed(2) : '0.00';

  const parsedCtr =
    Number(ctrImpressions) > 0 ? ((Number(ctrClicks) / Number(ctrImpressions)) * 100).toFixed(2) : '0.00';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Free CPM Calculator */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">Free CPM Calculator</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Cost Per 1,000 Impressions</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Campaign Cost ($)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={cpmCost}
              onChange={(e) => setCpmCost(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Ad Impressions</label>
            <input
              type="number"
              min="0"
              step="any"
              value={cpmImpressions}
              onChange={(e) => setCpmImpressions(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
          <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 block">
            Effective CPM
          </span>
          <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            ${parsedCpm}
          </span>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
            Formula: (Total Cost / Impressions) × 1,000
          </p>
        </div>
      </div>

      {/* 2. Online CPC Calculator */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand/15 text-brand flex items-center justify-center">
            <MousePointerClick className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">CPC Calculator Online</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Average Cost Per Click</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Ad Spend ($)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={cpcSpend}
              onChange={(e) => setCpcSpend(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Clicks / Visits</label>
            <input
              type="number"
              min="0"
              step="any"
              value={cpcClicks}
              onChange={(e) => setCpcClicks(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-brand/10 border border-brand/20 text-center">
          <span className="text-[11px] font-bold text-brand block">
            Average CPC
          </span>
          <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            ${parsedCpc}
          </span>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
            Compare vs. $0.00 cost in TrafiLoop 1:1 Exchange
          </p>
        </div>
      </div>

      {/* 3. CTR Calculator */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Percent className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">CTR Calculator</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Click-Through Rate Percentage</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Clicks</label>
            <input
              type="number"
              min="0"
              step="any"
              value={ctrClicks}
              onChange={(e) => setCtrClicks(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-slate-700 dark:text-slate-300">Total Impressions</label>
            <input
              type="number"
              min="0"
              step="any"
              value={ctrImpressions}
              onChange={(e) => setCtrImpressions(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block">
            Click-Through Rate (CTR)
          </span>
          <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
            {parsedCtr}%
          </span>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
            Formula: (Total Clicks / Impressions) × 100
          </p>
        </div>
      </div>
    </div>
  );
}
