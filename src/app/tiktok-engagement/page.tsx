import React from 'react';
import Link from 'next/link';
import { 
  Layers, 
  Play, 
  Heart, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Repeat 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'TikTok Video Views & Creator Engagement Exchange',
  description:
    'Boost TikTok video completion rates, authentic likes, and organic follower loops. Algorithmic dwell verification ensures high completion signals for the For You Page (FYP).',
  alternates: {
    canonical: 'https://trafiloop.org/tiktok-engagement',
  },
};

export default function TikTokEngagementPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Layers className="w-3.5 h-3.5 text-neutral-400" />
              <span>Isolated Platform Silo: TikTok ↔ TikTok Only</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-100">
              TikTok Video Views & Creator Engagement Loops
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Supercharge your TikTok For You Page (FYP) algorithm distribution with 100% video completion rates, focused dwell time, and reciprocal creator engagement.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Connect TikTok (+100 Free Credits)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app/watch"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 font-bold text-xs hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 text-neutral-400" />
                <span>Browse TikTok Queue</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Algorithm Completion Signal */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-4xl mx-auto space-y-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-black text-neutral-100">
              Why Video Completion Rate Matters on TikTok
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              The TikTok recommendation engine prioritizes full watch-through rates above all other metrics. When viewers watch your short video from start to finish without bouncing, the algorithm pushes it to wider audiences on the FYP.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-4">
              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-2">
                <div className="font-bold text-sm text-neutral-100">100% Completion Rate</div>
                <p className="text-xs text-neutral-400">Viewers cannot claim exchange points until the full video duration is watched with focused window tab.</p>
              </div>

              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-2">
                <div className="font-bold text-sm text-neutral-100">Sequential Watch + Like</div>
                <p className="text-xs text-neutral-400">Like button is unlocked only at the end of the video, preventing instant bot flagging.</p>
              </div>

              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-2">
                <div className="font-bold text-sm text-neutral-100">TikTok Silo Isolation</div>
                <p className="text-xs text-neutral-400">TikTok views only participate in TikTok queues, keeping algorithmic metrics clean and isolated.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
