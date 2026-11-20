'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe,
  ShieldCheck,
  Clock,
  Zap,
  Lock,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  Coins,
  Check,
} from 'lucide-react';

export function ViewerSimulator() {
  const [selectedDuration, setSelectedDuration] = useState<number>(30);
  const [elapsed, setElapsed] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isTabBlurred, setIsTabBlurred] = useState<boolean>(false);
  const [rewardClaimed, setRewardClaimed] = useState<boolean>(false);

  // Auto-tick timer simulation
  useEffect(() => {
    if (!isPlaying || isTabBlurred || rewardClaimed) return;

    const interval = setInterval(() => {
      setElapsed((prev) => {
        if (prev >= selectedDuration) {
          setRewardClaimed(true);
          return selectedDuration;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, isTabBlurred, rewardClaimed, selectedDuration]);

  const handleDurationChange = (sec: number) => {
    setSelectedDuration(sec);
    setElapsed(Math.floor(sec * 0.4));
    setRewardClaimed(false);
    setIsTabBlurred(false);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setElapsed(0);
    setRewardClaimed(false);
    setIsTabBlurred(false);
    setIsPlaying(true);
  };

  const remaining = Math.max(0, selectedDuration - elapsed);
  const percent = Math.min(100, Math.round((elapsed / selectedDuration) * 100));

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Browser Window Mockup */}
      <div className="rounded-3xl border border-slate-300 dark:border-white/15 bg-white dark:bg-obsidian-card shadow-2xl overflow-hidden transition-all">
        {/* Browser Top Chrome */}
        <div className="bg-slate-100 dark:bg-obsidian-canvas px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-slate-200 dark:border-obsidian-border flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
          {/* Window Buttons & URL */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
            </div>

            <div className="flex-1 min-w-0 max-w-sm sm:max-w-md flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-700 dark:text-slate-300 shadow-inner">
              <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate block min-w-0">https://yourdomain.com/blog/growth-seo-guide</span>
              <span className="ml-auto text-[10px] uppercase font-bold text-slate-400 shrink-0">HTTPS</span>
            </div>
          </div>

          {/* Dwell HUD Mini Status */}
          <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
            {isTabBlurred ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20 text-xs font-bold animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Timer Paused • Tab Inactive</span>
              </span>
            ) : rewardClaimed ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Dwell Verified (+15 Credits)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block shrink-0" />
                <span className="truncate">Focus Monitored • Active</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20 text-xs font-mono font-bold shrink-0">
              <Clock className="w-3 h-3" />
              <span>{remaining}s left</span>
            </span>
          </div>
        </div>

        {/* TrafiLoop Dwell HUD Bar (Inside Viewer) */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/40">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-extrabold text-xs text-white">Your Targeted Website Campaign</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Anti-Bounce Protected
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Companion Window Active • Google AdSense 100% Safe
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Progress Bar */}
            <div className="hidden sm:flex flex-col items-end gap-1">
              <span className="text-[11px] font-mono text-slate-300">
                {elapsed}s / {selectedDuration}s ({percent}%)
              </span>
              <div className="w-32 h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-brand to-emerald-400 transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            {/* Reward Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold">
              <Coins className="w-3.5 h-3.5" />
              <span>+15 Credits</span>
            </div>
          </div>
        </div>

        {/* Simulated Website Render Canvas */}
        <div className="p-6 sm:p-8 bg-slate-50/70 dark:bg-obsidian-canvas/50 min-h-[260px] flex flex-col justify-between space-y-6">
          {/* Simulated Article Layout */}
          <div className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase tracking-wider">
                Digital Publishing & SEO
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                How Dwell-Time Optimization Propels Search Rankings & Engagement
              </h3>
            </div>

            {/* Skeleton / Content preview */}
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              <p>
                When visitors stay on your web pages for over 30 to 180 seconds, search engines interpret the session as deeply engaging. TrafiLoop&apos;s active-tab visibility engine ensures visitors don&apos;t just open a tab and abandon it — they actively explore your content.
              </p>
            </div>

            {/* Simulated Google AdSense Responsive Unit */}
            <div className="rounded-xl border border-dashed border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Google AdSense Synchronized Companion Mode</span>
              </div>
              <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400 font-medium">
                Destination renders in a synchronized top-level window so all ads, banners, and analytics scripts load 100% legitimately without iframe restrictions.
              </p>
            </div>
          </div>

          {/* Interactive Simulation Notice */}
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand" />
              <span>
                <strong>Interactive Demo:</strong> Test dwell duration presets and tab-switch anti-bounce protection below.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-semibold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-white/20 transition-all"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlaying ? 'Pause' : 'Resume'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-semibold flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-white/20 transition-all"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Controls Panel */}
        <div className="p-4 sm:p-5 bg-slate-100 dark:bg-obsidian-canvas border-t border-slate-200 dark:border-obsidian-border space-y-3.5">
          {/* Row 1: Duration Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Select Dwell Target:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto">
              {[15, 30, 60, 120].map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => handleDurationChange(dur)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all text-center ${
                    selectedDuration === dur
                      ? 'bg-brand text-white shadow-md shadow-brand/25'
                      : 'bg-white dark:bg-obsidian-card text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-brand/40'
                  }`}
                >
                  {dur}s {dur === 30 ? '(Standard)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Action Buttons (Simulate Tab Blur & Promote My Site) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-200/60 dark:border-white/5">
            <button
              type="button"
              onClick={() => setIsTabBlurred(!isTabBlurred)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 flex-1 sm:flex-none ${
                isTabBlurred
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-300 shadow-sm'
                  : 'bg-white dark:bg-obsidian-card border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-rose-400'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{isTabBlurred ? 'Resume Active Window' : 'Simulate Tab Blur (Switch Away)'}</span>
            </button>

            <Link
              href="/register"
              prefetch={true}
              className="px-5 py-2 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.02] shrink-0"
            >
              <span>Promote My Site</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Real-time Network Telemetry Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">1,480+</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Active Webmasters Online</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">42.4s</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Average Dwell Duration</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="text-lg sm:text-xl font-black text-indigo-600 dark:text-indigo-400">98.7%</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Anti-Bounce Completion</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="text-lg sm:text-xl font-black text-sky-600 dark:text-sky-400">0% Bots</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Cryptographic Nonce Guard</div>
        </div>
      </div>
    </div>
  );
}
