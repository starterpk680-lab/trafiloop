import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Video, Clock, TrendingUp, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export const metadata: Metadata = {
  title: 'TikTok Engagement & Video Watch-Time Exchange — FYP Velocity',
  description:
    'Ignite TikTok FYP velocity with real completion rates, watch durations, and authentic creator interactions across an isolated TikTok loop.',
  keywords: [
    'tiktok views exchange',
    'tiktok fyp algorithm',
    'free tiktok completion views',
    'tiktok watch time exchange',
  ],
};

export default function TikTokExchangePillarPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-500/30 text-xs font-bold">
            <Video className="w-4 h-4" />
            <span>Dedicated TikTok Channel (TikTok ↔ TikTok)</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            High-Completion TikTok Video Watch Loops
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            The #1 ranking factor on TikTok is completion rate. TrafiLoop ensures every viewer completes your designated stay duration with active-tab focus monitoring before earning credits.
          </p>
        </div>

        <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-br from-teal-500/10 via-white to-white dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-6 shadow-xl">
          <h3 className="font-black text-lg text-slate-900 dark:text-white">Full Dwell-Time Compliance for TikTok Creators</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl font-medium">
            TrafiLoop tracks real seconds on video pages, preventing rapid swipe-aways that trigger negative algorithmic signals. Every completed view acts as high-retention proof.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              href="/app/watch?platform=tiktok"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white flex items-center justify-center gap-2 shadow-md shadow-brand/20 transition-all"
            >
              <span>Explore TikTok Video Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
