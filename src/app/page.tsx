import React from 'react';
import Link from 'next/link';
import { 
  Globe, 
  Youtube, 
  Instagram, 
  Layers, 
  Repeat, 
  Coins, 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Flame, 
  Lock 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'TrafiLoop — Real Traffic & Social Engagement Exchange Platform',
  description:
    'Decentralized traffic and creator engagement exchange platform. Dwell-time verified website visitors, YouTube watch-time, Instagram and TikTok creator loops with 1:1 zero-coin reciprocal pools and escrow-backed credit campaigns.',
  alternates: {
    canonical: 'https://trafiloop.org',
  },
};

export default function HomePage() {
  const platformSilos = [
    {
      title: 'Website Traffic Exchange',
      slug: '/website-traffic-exchange',
      icon: Globe,
      description: 'Exchange verified organic visitors with mandatory stay durations (15s to 180s) and active window focus detection.',
      features: ['Active Tab Focus Enforcement', 'Zero Bounce Guarantee', 'Site ↔ Site Silo Isolation'],
    },
    {
      title: 'YouTube Watch Exchange',
      slug: '/youtube-watch-exchange',
      icon: Youtube,
      description: 'Boost authentic watch-time hours, likes, and subscribers with sequential watch-before-engage state machine gating.',
      features: ['Sequential Action Lock', 'Verified Channel Handles', 'Clawback Undo Protection'],
    },
    {
      title: 'Instagram Post Dwell',
      slug: '/instagram-engagement',
      icon: Instagram,
      description: 'Drive real impressions, reel watch durations, and follower growth through authenticated account exchange loops.',
      features: ['Reels & Carousel Dwell', 'Follower Reciprocity', 'Real Verified Profiles'],
    },
    {
      title: 'TikTok Creator Loops',
      slug: '/tiktok-engagement',
      icon: Layers,
      description: 'Supercharge algorithmic video completion signals with verified short-form dwell times and creator follow loops.',
      features: ['Algorithm Completion Signal', '1:1 Zero-Coin Queues', 'Single-Tab Anti-Farming'],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 md:pt-28 md:pb-24 px-4 sm:px-6 lg:px-8 border-b border-neutral-800">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
              <span>Anti-Bounce Dwell Protection & 4 Isolated Platform Silos</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-neutral-100 max-w-4xl mx-auto leading-tight">
              The Real Traffic & Social Engagement Exchange
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Exchange authentic visitors, watch-time, and creator engagement. Powered by active tab focus enforcement, 1:1 zero-coin reciprocal pools, and escrow-backed credit campaigns.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <span>Claim 100 Starter Credits</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app/reciprocal"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 font-bold text-sm hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <Repeat className="w-4 h-4 text-neutral-400" />
                <span>Explore 1:1 Reciprocal Loop</span>
              </Link>
            </div>

            {/* Live Trust Metrics Ticker */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto border-t border-neutral-850">
              <div className="space-y-0.5">
                <div className="font-mono text-2xl font-black text-neutral-100">1,480,000+</div>
                <div className="text-xs text-neutral-500">Verified Dwell Visits</div>
              </div>
              <div className="space-y-0.5">
                <div className="font-mono text-2xl font-black text-neutral-100">100% Focused</div>
                <div className="text-xs text-neutral-500">Active Tab Guaranteed</div>
              </div>
              <div className="space-y-0.5">
                <div className="font-mono text-2xl font-black text-neutral-100">4 Isolated Silos</div>
                <div className="text-xs text-neutral-500">Zero Cross-Contamination</div>
              </div>
              <div className="space-y-0.5">
                <div className="font-mono text-2xl font-black text-neutral-100">1:1 Zero-Coin</div>
                <div className="text-xs text-neutral-500">Pure Reciprocal Queues</div>
              </div>
            </div>
          </div>
        </section>

        {/* Dual Operating Economy Modes */}
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-neutral-100">
                Dual-Economy Exchange Architecture
              </h2>
              <p className="text-sm text-neutral-400">
                Choose between zero-cost mutual reciprocity or high-velocity on-demand credit campaigns.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Mode 1: 1:1 Reciprocal */}
              <div className="p-8 rounded-3xl border border-neutral-800 bg-neutral-900/60 space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                  <Repeat className="w-6 h-6 text-neutral-300" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Mode 1 • Zero Net Coin Cost
                  </span>
                  <h3 className="text-xl font-black text-neutral-100">
                    1:1 Reciprocal Loop ("Views-for-Views")
                  </h3>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Perfect for creators starting with zero budget. View another creator's site or video for 30s to 60s, and instantly receive 1 reciprocal delivery credit so an active member views your active listing in return.
                </p>
                <ul className="space-y-2 text-xs text-neutral-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Net coin wallet balance change is strictly 0</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Strictly isolated per platform channel</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Equal dwell requirements for both sides</span>
                  </li>
                </ul>
              </div>

              {/* Mode 2: Credit Paid Campaign */}
              <div className="p-8 rounded-3xl border border-neutral-800 bg-neutral-900/60 space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                  <Coins className="w-6 h-6 text-neutral-300" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Mode 2 • Escrow-Backed Speed
                  </span>
                  <h3 className="text-xl font-black text-neutral-100">
                    Credit-Based Campaign Economy
                  </h3>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  When you want volume on demand without waiting to reciprocate, fund a credit campaign. Total campaign costs are locked in safe escrow and released incrementally upon verified viewer completion.
                </p>
                <ul className="space-y-2 text-xs text-neutral-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Escrow funds locked atomically via PostgreSQL RPC</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Viewers browse Watch to Earn feed to earn coins</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                    <span>Instant automatic escrow refund if paused or banned</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Strictly Isolated Channels */}
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-neutral-800">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-neutral-100">
                4 Dedicated Platform Channels
              </h2>
              <p className="text-sm text-neutral-400">
                Zero cross-contamination. Every channel operates independently to preserve authentic algorithmic signals.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {platformSilos.map((silo) => {
                const Icon = silo.icon;
                return (
                  <Link
                    key={silo.slug}
                    href={silo.slug}
                    className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900/80 hover:border-neutral-700 transition-all space-y-4 group flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center transition-transform group-hover:scale-105">
                        <Icon className="w-5 h-5 text-neutral-200" />
                      </div>
                      <h3 className="font-extrabold text-base text-neutral-100 group-hover:text-neutral-200">
                        {silo.title}
                      </h3>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {silo.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-semibold text-neutral-400 group-hover:text-neutral-200">
                      <span>Explore Channel</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Anti-Bounce & Active Dwell Spotlight */}
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/20">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
                <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
                <span>Anti-Bounce Heartbeat Guard</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-neutral-100">
                Zero Tab Farming. Strictly Active Window Focus.
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                Traditional traffic exchanges suffer from 99% bounce rates because bots run in invisible background tabs. TrafiLoop binds directly to the HTML5 Page Visibility API and transmits signed 5-second server heartbeats with cryptographic session nonces.
              </p>
              <div className="space-y-2 text-xs text-neutral-300">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-400" />
                  <span>Timer immediately freezes when user switches browser tabs</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-neutral-400" />
                  <span>Single active viewing session lock prevents parallel multi-tab abuse</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                  <span>Sequential 3-stage lock: Watch countdown must finish before engagement unlocks</span>
                </div>
              </div>
            </div>

            {/* Visual HUD Mock Card */}
            <div className="p-6 rounded-3xl border border-neutral-800 bg-neutral-900/80 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-400 animate-ping" />
                  <span>SESSION NONCE ACTIVE</span>
                </div>
                <span className="font-mono text-xs font-bold text-neutral-200">30s / 30s Required</span>
              </div>
              <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-400">Target URL:</span>
                  <span className="font-mono text-neutral-200">https://creator-site.com</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-400">Visibility Status:</span>
                  <span className="font-mono text-neutral-200 font-bold">FOCUS_VISIBLE (100%)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-400">Heartbeat Cadence:</span>
                  <span className="font-mono text-neutral-200">Signed HMAC (5.0s)</span>
                </div>
              </div>
              <div className="p-3 rounded-lg border border-neutral-700 bg-neutral-800/60 text-center text-xs font-bold text-neutral-200">
                Engagement Triggers Unlocked upon Dwell Completion
              </div>
            </div>
          </div>
        </section>

        {/* Free Credits & Onboarding CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 text-center border-b border-neutral-800">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-100">
              Start With 100 Free Starter Credits
            </h2>
            <p className="text-sm text-neutral-400 max-w-xl mx-auto leading-relaxed">
              Join thousands of creators driving real website visitors and social engagement today. No credit card required.
            </p>
            <div className="pt-2">
              <Link
                href="/login?mode=signup"
                className="px-8 py-4 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-xl inline-flex items-center gap-2"
              >
                <span>Create Free Creator Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
