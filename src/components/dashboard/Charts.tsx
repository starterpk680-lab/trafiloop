'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  TrendingUp,
  PieChart,
  Clock,
  ShieldCheck,
  Zap,
  Sparkles,
  ArrowRight,
  Plus,
} from 'lucide-react';

interface DataPoint {
  label: string;
  date: string;
  earned: number;
  received: number;
  dwellAvg: number;
}

interface DwellSegment {
  name: string;
  count: number;
  share: number;
  color: string;
}

interface AnalyticsData {
  totalActivity: number;
  totalCreditsEarned: number;
  totalViewsDelivered: number;
  avgStaySec: number;
  completionRate: number;
  data7d: DataPoint[];
  data30d: DataPoint[];
  dwellSegments: DwellSegment[];
}

export function DashboardCharts() {
  const [timeframe, setTimeframe] = useState<'7d' | '30d'>('7d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchAnalytics() {
      try {
        const res = await fetch('/api/user/analytics');
        if (res.ok) {
          const json = await res.json();
          if (json.success && isMounted) {
            setAnalytics(json.analytics);
          }
        }
      } catch (err) {
        console.error('Failed to load user analytics:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchAnalytics();
    return () => {
      isMounted = false;
    };
  }, []);

  const currentData: DataPoint[] =
    analytics && (timeframe === '7d' ? analytics.data7d : analytics.data30d)
      ? timeframe === '7d'
        ? analytics.data7d
        : analytics.data30d
      : [
          { label: 'Mon', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Tue', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Wed', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Thu', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Fri', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Sat', date: '', earned: 0, received: 0, dwellAvg: 0 },
          { label: 'Sun', date: '', earned: 0, received: 0, dwellAvg: 0 },
        ];

  const maxEarned = Math.max(1, ...currentData.map((d) => d.earned));
  const hasActivity = (analytics?.totalActivity ?? 0) > 0;

  const dwellIcons: Record<string, React.ElementType> = {
    '30s Standard Stay': Clock,
    '60s High Retention': ShieldCheck,
    '15s Rapid Visit': Zap,
    '120s+ Deep Read': Globe,
  };

  const dwellSegments: DwellSegment[] = analytics?.dwellSegments || [
    { name: '30s Standard Stay', count: 0, share: 0, color: '#0EA5E9' },
    { name: '60s High Retention', count: 0, share: 0, color: '#6366F1' },
    { name: '15s Rapid Visit', count: 0, share: 0, color: '#F59E0B' },
    { name: '120s+ Deep Read', count: 0, share: 0, color: '#10B981' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Performance Velocity Chart */}
      <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors relative">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Performance Velocity</h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                Credits earned from exchange queues vs. verified views delivered to your website campaigns
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-obsidian-canvas p-1 rounded-xl border border-slate-200 dark:border-white/5 self-start">
              <button
                onClick={() => setTimeframe('7d')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  timeframe === '7d'
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeframe('30d')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  timeframe === '30d'
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          {/* Bar Visualization Canvas */}
          <div className="h-56 w-full flex items-end gap-3 sm:gap-6 pt-6 pb-2 px-2 border-b border-slate-100 dark:border-white/5 relative">
            {/* If new user has 0 activity, show empty-state overlay prompt */}
            {!loading && !hasActivity && (
              <div className="absolute inset-x-4 inset-y-6 z-10 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-slate-50/90 dark:bg-obsidian-card/90 backdrop-blur-xs border border-dashed border-slate-300 dark:border-white/10 space-y-2">
                <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  No Exchange Activity Recorded Yet
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm font-medium">
                  Your daily velocity chart will plot credits earned and website views delivered in real time as you participate.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href="/app/watch"
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-brand hover:bg-brand-hover text-white transition-all shadow-sm flex items-center gap-1"
                  >
                    <span>Visit to Earn Coins</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    href="/app/campaigns"
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-white/10 hover:bg-slate-100 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 transition-all"
                  >
                    Launch Campaign
                  </Link>
                </div>
              </div>
            )}

            {/* Bars */}
            {currentData.map((item, idx) => {
              const heightPercent = hasActivity && maxEarned > 0
                ? Math.max(6, Math.round((item.earned / maxEarned) * 100))
                : 4; // Flat baseline for 0 activity
              const isHovered = hoveredIndex === idx;

              return (
                <div
                  key={item.label}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
                >
                  {/* Tooltip */}
                  {isHovered && hasActivity && (
                    <div className="absolute -top-12 z-20 bg-slate-900 text-white border border-slate-700 px-2.5 py-1.5 rounded-lg text-center shadow-xl pointer-events-none whitespace-nowrap">
                      <div className="text-[11px] font-bold text-emerald-400 tabular-nums">
                        +{item.earned} Credits Earned
                      </div>
                      <div className="text-[10px] text-slate-300 tabular-nums">
                        {item.received} Website Views Delivered
                      </div>
                    </div>
                  )}

                  {/* Dual Bar Track */}
                  <div className="w-full max-w-[28px] h-full flex items-end gap-1">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-md transition-all duration-300 relative ${
                        hasActivity
                          ? 'bg-brand group-hover:bg-brand-hover shadow-xs'
                          : 'bg-slate-200 dark:bg-white/10'
                      }`}
                    />
                  </div>

                  {/* X-axis label */}
                  <span className="text-[10px] text-slate-500 font-mono mt-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart Sub-legend */}
        <div className="mt-4 pt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded ${hasActivity ? 'bg-brand' : 'bg-slate-300 dark:bg-white/20'}`} />
              <span>Verified Credits Earned</span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-white/10" />
              <span>Site Views Delivered</span>
            </span>
          </div>

          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
            {hasActivity ? `Avg Stay: ${analytics?.avgStaySec || 0}s` : 'Status: Ready to Start'}
          </span>
        </div>
      </div>

      {/* 2. Website Dwell Segments & Dwell Retention */}
      <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 flex flex-col justify-between shadow-sm dark:shadow-none transition-colors">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <PieChart className="w-4 h-4 text-indigo-500" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Dwell-Time Segments</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-5 font-medium">
            {hasActivity
              ? 'Verified website visits distributed across stay requirements'
              : 'Complete your first website visit to generate stay distribution'}
          </p>

          {/* Stack Bar */}
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 dark:bg-obsidian-canvas mb-6">
            {hasActivity ? (
              dwellSegments.map((ch) => (
                <div
                  key={ch.name}
                  style={{ width: `${ch.share}%`, backgroundColor: ch.color }}
                  className="h-full hover:opacity-90 transition-opacity"
                  title={`${ch.name}: ${ch.share}%`}
                />
              ))
            ) : (
              <div className="w-full h-full bg-slate-200 dark:bg-white/10 rounded-full" />
            )}
          </div>

          {/* Dwell distribution list */}
          <div className="space-y-3">
            {dwellSegments.map((ch) => {
              const Icon = dwellIcons[ch.name] || Clock;
              return (
                <div key={ch.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="p-1.5 rounded-lg"
                      style={{ backgroundColor: `${ch.color}15`, color: ch.color }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">{ch.name}</span>
                  </div>
                  <span className="tabular-nums font-extrabold text-slate-900 dark:text-white">
                    {hasActivity ? `${ch.share}%` : '0%'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Dwell Retention Metric */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Dwell-Time Completion Rate</span>
            </span>
            <span className="tabular-nums font-extrabold text-emerald-700 dark:text-emerald-400">
              {hasActivity ? `${analytics?.completionRate || 100}%` : '100% Guaranteed'}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-obsidian-canvas overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
              style={{ width: hasActivity ? `${analytics?.completionRate || 100}%` : '0%' }}
            />
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Active-tab visibility guard ensures 0% bounce and verified dwell times on every website view.
          </p>
        </div>
      </div>
    </div>
  );
}
