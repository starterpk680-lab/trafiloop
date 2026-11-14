import React from 'react';
import Link from 'next/link';
import { 
  Instagram, 
  Heart, 
  UserPlus, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Repeat 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'Instagram Real Account Growth & Post Engagement',
  description:
    'Boost Instagram reels dwell time, carousel impressions, and real creator followers. Authentic account-to-account exchange with anti-bot dwell verification.',
  alternates: {
    canonical: 'https://trafiloop.org/instagram-engagement',
  },
};

export default function InstagramEngagementPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Instagram className="w-3.5 h-3.5 text-neutral-400" />
              <span>Isolated Platform Silo: Instagram ↔ Instagram Only</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-100">
              Instagram Reel Dwell & Follower Exchange
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Drive real Instagram post impressions, extended reel watch durations, and authentic follower growth with verified creator accounts.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Connect Instagram (+100 Free Credits)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app/watch"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 font-bold text-xs hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 text-neutral-400" />
                <span>Explore Instagram Feed</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-400">
            <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-3">
              <Heart className="w-5 h-5 text-neutral-200" />
              <h3 className="font-extrabold text-sm text-neutral-100">Reels & Post Dwell</h3>
              <p className="leading-relaxed">Signals to the Instagram Explore algorithm that viewers are actively staying on your media for 30s to 60s.</p>
            </div>

            <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-3">
              <UserPlus className="w-5 h-5 text-neutral-200" />
              <h3 className="font-extrabold text-sm text-neutral-100">Real Creator Profiles</h3>
              <p className="leading-relaxed">All engagement originates from verified connected accounts. No fake headless browser bots.</p>
            </div>

            <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-3">
              <ShieldCheck className="w-5 h-5 text-neutral-200" />
              <h3 className="font-extrabold text-sm text-neutral-100">Clawback Protection</h3>
              <p className="leading-relaxed">Automatic background audits verify follower retention. Unfollowing results in coin clawbacks and penalty strikes.</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
