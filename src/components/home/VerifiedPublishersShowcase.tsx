'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Globe,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Award,
  Crown,
  Medal,
  Flame,
} from 'lucide-react';

interface RankedPublisher {
  id: string;
  rank: number;
  username: string;
  display_name: string;
  avatar_url: string;
  website_domain: string;
  website_url: string;
  trust_score: number;
  verified_at: string;
  engagement_score: number;
  completed_views: number;
  streak_count: number;
  tier: 'grandmaster' | 'master' | 'elite' | 'star' | 'creator';
  award_title: string;
  award_badge_label: string;
  award_tick_type: 'crown' | 'gold_medal' | 'silver_medal' | 'bronze_star' | 'verified_diamond';
}

export function VerifiedPublishersShowcase() {
  const [publishers, setPublishers] = useState<RankedPublisher[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(3);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublishers() {
      try {
        const res = await fetch('/api/publishers/verified');
        if (res.ok) {
          const data = await res.json();
          if (data.publishers && data.publishers.length > 0) {
            setPublishers(data.publishers);
          }
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    loadPublishers();
  }, []);

  // Responsive items per page
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 640) {
        setItemsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerPage(2);
      } else {
        setItemsPerPage(3);
      }
    }
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalPages = Math.max(1, Math.ceil(publishers.length / itemsPerPage));

  // Auto-slide every 6 seconds if multiple pages
  useEffect(() => {
    if (totalPages <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalPages);
    }, 6000);
    return () => clearInterval(timer);
  }, [totalPages]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalPages);
  };

  if (loading || publishers.length === 0) {
    return null;
  }

  const visiblePublishers = publishers.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas/40 transition-colors">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-500/20">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>Top 10 Active Publishers &amp; Leaderboard</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Top Ranked Webmasters &amp; Authentic Sites
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl font-medium">
              Ranked automatically by site activeness, community dwell delivery, daily streak, and verified domain ownership. The more active you are in the exchange, the higher you climb.
            </p>
          </div>

          {/* Navigation Controls */}
          {totalPages > 1 && (
            <div className="flex items-center gap-2 self-start sm:self-end">
              <button
                onClick={handlePrev}
                aria-label="Previous Page"
                className="w-9 h-9 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold text-slate-500 px-1">
                Page {currentIndex + 1} of {totalPages}
              </span>
              <button
                onClick={handleNext}
                aria-label="Next Page"
                className="w-9 h-9 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Animated Carousel Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-500">
          {visiblePublishers.map((pub) => {
            const isRank1 = pub.rank === 1;
            const isRank2 = pub.rank === 2;
            const isRank3 = pub.rank === 3;
            const isTop5 = pub.rank <= 5;

            return (
              <div
                key={pub.id}
                className={`rounded-3xl border bg-white dark:bg-obsidian-card p-6 space-y-4 transition-all shadow-sm hover:shadow-md group flex flex-col justify-between ${
                  isRank1
                    ? 'border-amber-300 dark:border-amber-500/40 ring-1 ring-amber-500/20'
                    : isRank2
                    ? 'border-amber-200 dark:border-amber-400/30'
                    : isRank3
                    ? 'border-slate-300 dark:border-slate-500/30'
                    : 'border-slate-200 dark:border-obsidian-border hover:border-brand/40'
                }`}
              >
                <div className="space-y-4">
                  {/* User & Rank Badge Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={pub.avatar_url || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + pub.username}
                          alt={pub.display_name}
                          className="w-11 h-11 rounded-2xl object-cover border border-slate-200 dark:border-white/10"
                        />
                        {/* Micro Rank Pin */}
                        <span
                          className={`absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-xs ${
                            isRank1
                              ? 'bg-amber-500 ring-2 ring-white dark:ring-obsidian-card'
                              : isRank2
                              ? 'bg-amber-600 ring-2 ring-white dark:ring-obsidian-card'
                              : isRank3
                              ? 'bg-slate-500 ring-2 ring-white dark:ring-obsidian-card'
                              : 'bg-indigo-600'
                          }`}
                        >
                          #{pub.rank}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                          {pub.display_name}
                        </h4>
                        <p className="text-xs text-slate-500 font-mono truncate">@{pub.username}</p>
                      </div>
                    </div>

                    {/* Rank Badge & Trust Pill */}
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {isRank1 ? (
                        <div className="px-2.5 py-0.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-black flex items-center gap-1 shadow-xs">
                          <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                          <span>#1 Ranked</span>
                        </div>
                      ) : isRank2 ? (
                        <div className="px-2.5 py-0.5 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-amber-200 text-[11px] font-black flex items-center gap-1">
                          <Medal className="w-3.5 h-3.5 text-amber-500" />
                          <span>#2 Ranked</span>
                        </div>
                      ) : isRank3 ? (
                        <div className="px-2.5 py-0.5 rounded-xl bg-slate-300/30 border border-slate-400/30 text-slate-700 dark:text-slate-200 text-[11px] font-black flex items-center gap-1">
                          <Medal className="w-3.5 h-3.5 text-slate-400" />
                          <span>#3 Ranked</span>
                        </div>
                      ) : (
                        <div className="px-2.5 py-0.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[11px] font-black flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" />
                          <span>#{pub.rank} Ranked</span>
                        </div>
                      )}
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                        {pub.trust_score}/100 Trust
                      </span>
                    </div>
                  </div>

                  {/* Verified Domain & Award Type Tick */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Verified Domain</span>

                      {/* Dynamic Award Ticks Based on Engagement Rank */}
                      {isRank1 ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-black flex items-center gap-1 text-[11px] shadow-xs">
                          <Crown className="w-3 h-3 text-amber-500 fill-amber-500" /> {pub.award_badge_label}
                        </span>
                      ) : isRank2 ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-amber-700 dark:text-amber-200 font-black flex items-center gap-1 text-[11px]">
                          <Medal className="w-3 h-3 text-amber-500" /> {pub.award_badge_label}
                        </span>
                      ) : isRank3 ? (
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-white/10 border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 font-black flex items-center gap-1 text-[11px]">
                          <Medal className="w-3 h-3 text-slate-400" /> {pub.award_badge_label}
                        </span>
                      ) : isTop5 ? (
                        <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-700 dark:text-sky-300 font-black flex items-center gap-1 text-[11px]">
                          <Sparkles className="w-3 h-3 text-sky-500" /> {pub.award_badge_label}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {pub.award_badge_label}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <Globe className="w-4 h-4 text-brand shrink-0" />
                      <span className="font-mono font-bold text-xs text-slate-900 dark:text-white truncate">
                        {pub.website_domain}
                      </span>
                    </div>

                    {/* Automated Engagement & Activeness Telemetry */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 dark:border-white/5 text-center">
                      <div className="bg-white/70 dark:bg-white/5 py-1 px-1 rounded-lg border border-slate-200/50 dark:border-white/5">
                        <div className="text-[10px] text-slate-400 font-semibold">Activity</div>
                        <div className="text-[11px] font-black text-brand font-mono">
                          {pub.engagement_score.toLocaleString()} pts
                        </div>
                      </div>
                      <div className="bg-white/70 dark:bg-white/5 py-1 px-1 rounded-lg border border-slate-200/50 dark:border-white/5">
                        <div className="text-[10px] text-slate-400 font-semibold">Dwell Views</div>
                        <div className="text-[11px] font-black text-slate-800 dark:text-slate-200 font-mono">
                          {pub.completed_views}
                        </div>
                      </div>
                      <div className="bg-white/70 dark:bg-white/5 py-1 px-1 rounded-lg border border-slate-200/50 dark:border-white/5">
                        <div className="text-[10px] text-slate-400 font-semibold flex items-center justify-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 text-amber-500" /> Streak
                        </div>
                        <div className="text-[11px] font-black text-amber-600 dark:text-amber-400 font-mono">
                          {pub.streak_count}d
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer / Live Site Link (Explicit Do-Follow Backlink for SEO) */}
                <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" /> Do-Follow Backlink
                  </span>
                  <a
                    href={pub.website_url}
                    target="_blank"
                    rel="dofollow noopener"
                    className="text-brand hover:text-brand-hover font-black inline-flex items-center gap-1 group-hover:underline"
                    title={`SEO Do-Follow Backlink to ${pub.website_domain}`}
                  >
                    <span>Visit Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Dots for Top 10 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                aria-label={`Go to page ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  currentIndex === i
                    ? 'w-7 bg-brand'
                    : 'w-2 bg-slate-300 dark:bg-white/20 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}

        {/* Bottom Callout */}
        <div className="rounded-3xl border border-indigo-200 dark:border-brand/30 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/50 dark:from-brand/10 dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 text-center sm:text-left">
            <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="w-4 h-4 text-brand" />
              <span>Are you a website publisher or blogger?</span>
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              Register your domain today, verify ownership via Meta Tag, TXT or DNS, and climb the Top 10 Leaderboard while earning +30 bonus credits.
            </p>
          </div>

          <Link
            href="/register"
            prefetch={true}
            className="px-6 py-3 rounded-2xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/20 transition-all shrink-0 hover:scale-[1.02]"
          >
            Register &amp; Claim #1 Rank
          </Link>
        </div>
      </div>
    </section>
  );
}
