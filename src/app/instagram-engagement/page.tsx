import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Instagram, Heart, MessageCircle, ArrowRight, ShieldCheck, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Instagram Engagement Exchange — Organic Likes, Saves & Reach',
  description:
    'Boost organic Instagram reach, saves, and likes through verified creator engagement pods. Strict channel isolation ensures Instagram accounts only interact with Instagram creators.',
  keywords: [
    'instagram engagement pod',
    'instagram likes exchange',
    'free instagram views',
    'organic instagram reach',
  ],
};

export default function InstagramExchangePillarPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-500 border border-pink-200 dark:border-pink-500/30 text-xs font-bold">
            <Instagram className="w-4 h-4" />
            <span>Dedicated Instagram Channel (IG ↔ IG)</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Authentic Instagram Creator Engagement Loops
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            No bots, no fake accounts. In-site handle verification guarantees that real, signed-in Instagram creators view your posts and reels, boosting Explore page visibility.
          </p>
        </div>

        <div className="rounded-3xl border border-pink-500/30 bg-gradient-to-br from-pink-500/10 via-white to-white dark:via-obsidian-card dark:to-obsidian-card p-6 sm:p-8 space-y-6 shadow-xl">
          <h3 className="font-black text-lg text-slate-900 dark:text-white">Why Authentic Engagement Matters for the Instagram Algorithm</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl font-medium">
            Instagram penalizes instant bot likes. TrafiLoop requires viewers to spend active dwell time on your content before unlocking engagement actions, signaling genuine interest to Instagram&apos;s ranking system.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              href="/app/watch?platform=instagram"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white flex items-center justify-center gap-2 shadow-md shadow-brand/20 transition-all"
            >
              <span>Explore Instagram Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
