import React from 'react';
import Link from 'next/link';
import { 
  Globe, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Repeat, 
  Lock, 
  AlertTriangle 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'Website Traffic Exchange — Dwell-Time Verified Visitors',
  description:
    'Drive real organic website visitors with mandatory stay durations (15s to 180s) and active tab focus enforcement. Zero bots, zero bounce rate, and strict site-to-site reciprocal loops.',
  alternates: {
    canonical: 'https://trafiloop.org/website-traffic-exchange',
  },
};

export default function WebsiteTrafficExchangePage() {
  const durations = [
    { sec: 15, label: '15 Seconds', desc: 'Fast impression verification' },
    { sec: 30, label: '30 Seconds', desc: 'Optimal for blogs & landing pages' },
    { sec: 60, label: '60 Seconds', desc: 'Deep engagement & read-through' },
    { sec: 120, label: '120 Seconds', desc: 'High-intent SaaS & app review' },
    { sec: 180, label: '180 Seconds', desc: 'Maximum dwell & SEO signal' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Globe className="w-3.5 h-3.5 text-neutral-400" />
              <span>Isolated Platform Silo: Site ↔ Site Only</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-100">
              Website Traffic Exchange with Active Dwell Verification
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              Eliminate fake hits and high bounce rates. TrafiLoop ensures every visitor keeps your webpage in active window focus for your required stay duration.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Launch Website Campaign (+100 Free Credits)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/app/reciprocal"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 font-bold text-xs hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <Repeat className="w-4 h-4 text-neutral-400" />
                <span>Join 1:1 Reciprocal Loop</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Duration Tiers */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-100">
                Customizable Dwell-Time Duration Tiers
              </h2>
              <p className="text-xs text-neutral-400">
                Pick the exact dwell duration matching your SEO and Google Analytics retention goals.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {durations.map((d) => (
                <div
                  key={d.sec}
                  className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/60 text-center space-y-2"
                >
                  <div className="font-mono text-2xl font-black text-neutral-100">{d.sec}s</div>
                  <div className="text-xs font-bold text-neutral-200">{d.label}</div>
                  <p className="text-[11px] text-neutral-400 leading-snug">{d.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Anti-Bounce Tech Explained */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800">
          <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-neutral-100 text-center">
              How the Anti-Bounce Guard Protects Your Website
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-400">
              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-2">
                <Clock className="w-5 h-5 text-neutral-200" />
                <h3 className="font-bold text-sm text-neutral-100">Instant Timer Pause</h3>
                <p>If the user tabs out or minimizes the browser, the countdown immediately freezes until focus is regained.</p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-2">
                <Lock className="w-5 h-5 text-neutral-200" />
                <h3 className="font-bold text-sm text-neutral-100">Single-Tab Lock</h3>
                <p>PostgreSQL unique indexes guarantee that a viewer can run at most one active exchange session at any time.</p>
              </div>
              <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-2">
                <ShieldCheck className="w-5 h-5 text-neutral-200" />
                <h3 className="font-bold text-sm text-neutral-100">Server Heartbeat Proof</h3>
                <p>Signed HMAC heartbeats every 5 seconds prove user engagement before credits or reciprocal counts are credited.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
