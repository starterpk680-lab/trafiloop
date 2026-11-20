'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={cn(
        'yt-skeleton rounded-lg',
        className
      )}
    />
  );
}

export function YouTubeCardSkeleton() {
  return (
    <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-4 space-y-4 shadow-xs dark:shadow-none transition-colors">
      {/* 16:9 Video / Web Preview Thumbnail */}
      <div className="relative aspect-video w-full rounded-2xl yt-skeleton overflow-hidden flex items-center justify-center">
        {/* Top-left tag badge (e.g. Active / Exchange) */}
        <div className="absolute top-2.5 left-2.5">
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        {/* Bottom-right duration pill (e.g. 0:30 dwell) */}
        <div className="absolute bottom-2.5 right-2.5">
          <Skeleton className="h-4 w-12 rounded-md" />
        </div>
      </div>

      {/* YouTube Style Metadata Row (Avatar + Multi-line text) */}
      <div className="flex items-start gap-3 pt-1">
        {/* Website / Channel Favicon Circle */}
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />

        {/* Content Lines */}
        <div className="flex-1 space-y-2 min-w-0">
          <Skeleton className="h-4 w-11/12 rounded-md" />
          <Skeleton className="h-3 w-3/5 rounded-md" />
          <div className="flex items-center gap-2 pt-0.5">
            <Skeleton className="h-2.5 w-20 rounded-sm" />
            <span className="text-slate-300 dark:text-slate-700 text-xs">•</span>
            <Skeleton className="h-2.5 w-24 rounded-sm" />
          </div>
        </div>
      </div>

      {/* Bottom Actions Row */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-obsidian-border/60">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full hidden sm:block" />
        </div>
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
    </div>
  );
}

// Backward-compatible alias for existing imports
export const CampaignCardSkeleton = YouTubeCardSkeleton;

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 space-y-3 shadow-xs dark:shadow-none transition-colors">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-24 rounded-md" />
        <Skeleton className="h-7 w-7 rounded-lg" />
      </div>
      <Skeleton className="h-7 w-28 rounded-lg" />
      <Skeleton className="h-2.5 w-36 rounded-md" />
    </div>
  );
}

export function SidebarSkeleton({ className = '' }: { className?: string }) {
  return (
    <aside
      className={`w-64 shrink-0 hidden lg:flex flex-col justify-between border-r border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-4 select-none transition-colors ${className}`}
    >
      <div className="space-y-6">
        {/* Logo / Brand Header */}
        <div className="flex items-center gap-2.5 px-2">
          <Skeleton className="w-8 h-8 rounded-xl shrink-0" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-2.5 w-20 rounded-md" />
          </div>
        </div>

        {/* Coin Balance Quick Stats Box */}
        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border/80 bg-slate-50 dark:bg-obsidian-canvas/60 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-20 rounded-md" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <div className="flex items-center justify-between pt-1">
            <Skeleton className="h-3 w-16 rounded-md" />
            <Skeleton className="h-3 w-20 rounded-md" />
          </div>
        </div>

        {/* Navigation Items (7 rows) */}
        <div className="space-y-1.5 pt-1">
          {[
            { width: 'w-24', badge: false },
            { width: 'w-28', badge: true },
            { width: 'w-32', badge: true },
            { width: 'w-28', badge: false },
            { width: 'w-36', badge: false },
            { width: 'w-24', badge: false },
            { width: 'w-32', badge: false },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-transparent"
            >
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="w-5 h-5 rounded-lg shrink-0" />
                <Skeleton className={`h-3.5 ${item.width} rounded-md`} />
              </div>
              {item.badge && <Skeleton className="h-4 w-8 rounded-full" />}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Profile & Logout Box */}
      <div className="pt-4 border-t border-slate-200 dark:border-obsidian-border space-y-2">
        <div className="flex items-center gap-3 p-2 rounded-xl">
          <Skeleton className="w-9 h-9 rounded-full shrink-0" />
          <div className="space-y-1.5 flex-1 min-w-0">
            <Skeleton className="h-3.5 w-20 rounded-md" />
            <Skeleton className="h-2.5 w-28 rounded-md" />
          </div>
          <Skeleton className="w-6 h-6 rounded-lg shrink-0" />
        </div>
      </div>
    </aside>
  );
}

export function TopHUDSkeleton() {
  return (
    <header className="sticky top-0 z-30 w-full h-16 border-b border-slate-200 dark:border-obsidian-border bg-white/90 dark:bg-obsidian-canvas/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between transition-colors">
      {/* Left: Mobile Toggle + Workspace Status */}
      <div className="flex items-center gap-3">
        <Skeleton className="lg:hidden w-8 h-8 rounded-xl" />
        <div className="hidden sm:flex items-center gap-2">
          <Skeleton className="h-3.5 w-28 rounded-md" />
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>
      </div>

      {/* Center: YouTube-style Search Capsule */}
      <div className="hidden md:flex items-center justify-center flex-1 max-w-md mx-6">
        <Skeleton className="w-full h-9 rounded-full" />
      </div>

      {/* Right: Streak, Coin Pill, Theme Toggle, User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Skeleton className="h-8 w-20 rounded-xl hidden sm:block" />
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-xl" />
        <Skeleton className="w-9 h-9 rounded-full shrink-0" />
      </div>
    </header>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      {/* Desktop Sidebar */}
      <SidebarSkeleton />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <TopHUDSkeleton />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 sm:space-y-8">
          {/* YouTube Topic Filter Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['w-16', 'w-24', 'w-32', 'w-28', 'w-36', 'w-24', 'w-28'].map((w, i) => (
              <Skeleton key={i} className={`h-8 ${w} rounded-lg shrink-0`} />
            ))}
          </div>

          {/* Page Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-8 w-60 rounded-xl" />
              <Skeleton className="h-4 w-80 max-w-full rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-36 rounded-xl" />
            </div>
          </div>

          {/* 4 Stat Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>

          {/* Escrow Guarantee Banner Skeleton */}
          <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-3 w-36 rounded-md" />
              <Skeleton className="h-4 w-72 rounded-md" />
              <Skeleton className="h-3 w-96 max-w-full rounded-md" />
            </div>
            <Skeleton className="h-7 w-32 rounded-full shrink-0" />
          </div>

          {/* YouTube Video / Campaign Cards Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-40 rounded-md" />
              <Skeleton className="h-4 w-20 rounded-md" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <YouTubeCardSkeleton />
              <YouTubeCardSkeleton />
              <YouTubeCardSkeleton />
              <YouTubeCardSkeleton />
              <YouTubeCardSkeleton />
              <YouTubeCardSkeleton />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
