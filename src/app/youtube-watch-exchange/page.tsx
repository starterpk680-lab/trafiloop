import React from 'react';
import Link from 'next/link';
import { 
  Youtube, 
  Play, 
  Heart, 
  UserPlus, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  Repeat 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'YouTube Watch-Time, Likes & Subscriber Exchange',
  description:
    'Grow your YouTube channel with authentic watch-time hours, verified video likes, and organic subscribers. Sequential watch-before-engage state machine gating prevents instant bot clicks.',
  alternates: {
    canonical: 'https://trafiloop.org/youtube-watch-exchange',
  },
};

export default function YouTubeWatchExchangePage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Youtube className="w-3.5 h-3.5 text-neutral-400" />
              <span>Isolated Platform Silo: YouTube ↔ YouTube Only</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-100">
              YouTube Watch-Time & Engagement Exchange
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Achieve the 4,000 watch-hours threshold and trigger YouTube algorithm recommendations with genuine, verified view durations and sequential engagement locks.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Start YouTube Loop (+100 Free Credits)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app/watch"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 font-bold text-xs hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 text-neutral-400" />
                <span>Browse YouTube Queue</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 3-Stage State Machine */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-100">
                The 3-Stage Sequential Watch-Before-Engage Engine
              </h2>
              <p className="text-xs text-neutral-400">
                YouTube flags instantaneous likes and instant subscriptions as spam. TrafiLoop enforces natural watch retention.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center font-mono font-bold text-neutral-100">
                  1
                </div>
                <h3 className="font-extrabold text-base text-neutral-100">
                  STAGE 1: Dwell Watch
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  The viewer watches the video with continuous window focus. During this countdown, the Like and Subscribe buttons are completely locked and disabled.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center font-mono font-bold text-neutral-100">
                  2
                </div>
                <h3 className="font-extrabold text-base text-neutral-100">
                  STAGE 2: Action Unlocked
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Only after the required watch duration elapses and passes server heartbeat verification, the UI unlocks the Like or Subscribe trigger.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/60 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center font-mono font-bold text-neutral-100">
                  3
                </div>
                <h3 className="font-extrabold text-base text-neutral-100">
                  STAGE 3: Verified Payout
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  The action is verified against the connected YouTube handle. Credits are disbursed and automated clawback background jobs monitor retention.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
