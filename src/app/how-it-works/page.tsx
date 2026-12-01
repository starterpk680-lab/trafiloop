import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import {
  Globe,
  Clock,
  ShieldCheck,
  Repeat,
  Coins,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Check,
  X,
  HelpCircle,
  TrendingUp,
  Eye,
  Lock,
  Layers,
  Zap,
  BarChart3,
  ExternalLink,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'How It Works — Step-by-Step Website Traffic Exchange Guide | TrafiLoop.org',
  description:
    "Learn how TrafiLoop's anti-bounce traffic exchange works: submit your URL, select 1:1 reciprocal or credit mode, verify real human dwell time (15s–180s), and safely grow Google AdSense impressions.",
  keywords: [
    'how website traffic exchange works',
    'free traffic exchange for beginners',
    'traffic exchange tutorial',
    '1:1 reciprocal loop',
    'dwell time verification',
    'anti-bounce traffic exchange',
    'how to promote a website for free',
    'safe google adsense traffic',
    'views for views guide',
    'increase session duration',
  ],
  alternates: {
    canonical: 'https://trafiloop.org/how-it-works',
  },
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold">
            <Repeat className="w-3.5 h-3.5" />
            <span>The Transparent Webmaster Exchange Guide</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            How TrafiLoop Works:{' '}
            <span className="bg-gradient-to-r from-brand via-indigo-600 to-emerald-600 dark:from-brand-light dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Real Dwell Time, Zero Bots
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            TrafiLoop is engineered from the ground up for publishers and webmasters who need real human visitors with guaranteed dwell times. Discover how our 4-step pipeline, dual economic modes, and anti-bounce verification engine work together.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center gap-2 hover:scale-[1.02]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Claim 100 Free Starter Credits</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/dwell-time-protection"
              className="px-6 py-3 rounded-xl text-xs font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all flex items-center gap-2 shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Explore Dwell-Time Protection</span>
            </Link>
          </div>
        </div>

        {/* 4-Step Interactive Pipeline Overview */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">The 4-Step Pipeline</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              From URL Submission to Verified Analytics Growth
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Every website campaign runs through our strict four-stage verification pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Step 1 */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-7 space-y-4 shadow-sm hover:border-sky-500/40 transition-all">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 font-black text-sm flex items-center justify-center border border-sky-500/30">
                  01
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20">
                  Setup &amp; Safety
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span>Submit Your Website URL</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Paste your blog post, landing page, or store URL. Our system instantly runs an automated HTTPS security precheck and validates frame compatibility. You select your mandatory dwell duration (15s, 30s, 60s, 90s, 120s, or 180s) and set optional daily visitor pacing caps.
              </p>
              <ul className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300 font-semibold pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Supports Blogger, WordPress, Webflow, Shopify &amp; Custom Domains</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Configurable dwell target from 15 to 180 seconds</span>
                </li>
              </ul>
            </div>

            {/* Step 2 */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-7 space-y-4 shadow-sm hover:border-indigo-500/40 transition-all">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-black text-sm flex items-center justify-center border border-indigo-500/30">
                  02
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  Economic Flexibility
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Repeat className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Choose Your Exchange Model</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Choose between two transparent economic models:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <div className="font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
                    <Repeat className="w-3 h-3" /> 1:1 Reciprocal Loop
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Zero coin cost. View fellow sites, earn 1:1 return visits automatically.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <div className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <Coins className="w-3 h-3" /> Credit-Paid Campaigns
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Spend balance for immediate high-velocity traffic without viewing.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-7 space-y-4 shadow-sm hover:border-emerald-500/40 transition-all">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black text-sm flex items-center justify-center border border-emerald-500/30">
                  03
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                  Anti-Bounce Verification
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Verified Active-Tab Session</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                A verified webmaster views your website. TrafiLoop binds directly to HTML5 Page Visibility listeners and window focus events. If the user navigates away or switches tabs, the timer immediately pauses. Rolling 5-second server heartbeats cryptographically verify continuous engagement.
              </p>
              <ul className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300 font-semibold pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Tab-switch auto-pause prevents background surfing</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Top-level companion window ensures Google AdSense renders safely</span>
                </li>
              </ul>
            </div>

            {/* Step 4 */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-7 space-y-4 shadow-sm hover:border-amber-500/40 transition-all">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black text-sm flex items-center justify-center border border-amber-500/30">
                  04
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                  Analytics &amp; SEO Impact
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span>Real Analytics &amp; Authority Growth</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Once the required dwell time is met, the visit is completed and the payout is released from escrow. In Google Analytics 4, your site records high Average Session Duration and low Bounce Rates, signaling genuine audience engagement to Google Search algorithms.
              </p>
              <ul className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300 font-semibold pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Google Analytics 4 registers authentic session duration</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Eliminates pogo-sticking bounce penalties</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Deep Dive: Dual Economy Architecture */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-8 sm:p-10 space-y-8 shadow-sm">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Transparent Economics
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Two Exchange Modes to Match Your Goals
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Whether you want completely free reciprocity or on-demand traffic velocity, TrafiLoop supports both seamlessly.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas">
                  <th className="py-4 px-6 font-extrabold text-slate-900 dark:text-white">Feature</th>
                  <th className="py-4 px-6 font-extrabold text-indigo-600 dark:text-indigo-400">
                    1:1 Reciprocal Loop (&quot;Views-for-Views&quot;)
                  </th>
                  <th className="py-4 px-6 font-extrabold text-amber-600 dark:text-amber-400">
                    Credit-Paid Campaigns
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Coin Cost</td>
                  <td className="py-3.5 px-6 text-emerald-600 dark:text-emerald-400 font-bold">
                    0 Coins (Strictly 100% Free)
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Spent from earned credit balance
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">How You Earn</td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    View 1 fellow site = 1 return visitor to your site
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Earn credits via viewing, daily streaks &amp; referrals
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Delivery Pacing</td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Natural 1:1 reciprocal peer queue
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Immediate on-demand velocity
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Dwell Time Guarantee</td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Equal duration parity (e.g. 30s for 30s)
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Custom duration choice (15s–180s)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Escrow Protection</td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    Automatic reciprocal queue lock
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">
                    100% coins reserved in escrow vault
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 3 Pillars of Anti-Cheat Technology */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Fraud Prevention
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Why TrafiLoop Traffic is 100% Bot-Free
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Our triple-layer anti-fraud engine actively prevents automated scripts, headless browsers, and fake proxy surf pools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Disposable Email &amp; IP Gate</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Automated multi-account farms rely on temporary burner emails. TrafiLoop cross-references a live database of 3,000+ disposable email domains and blocks them at registration.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Rolling Cryptographic Heartbeats</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Client timers cannot be forged via Chrome DevTools or scripts. Every 5 seconds, an incremental encrypted heartbeat token is synchronized between the browser and backend.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Page Visibility API Locking</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                The session pauses whenever the tab is blurred, minimized, or covered. A 30-second visit requires 30 actual seconds of active screen attention.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Frequently Asked Questions</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Common Questions About How TrafiLoop Works
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>Do I have to view other sites to get visitors to mine?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                No! While our 1:1 Reciprocal Loop is completely free and requires viewing fellow sites in a 1-for-1 ratio, you can also launch Credit-Paid campaigns using the 100 free starter credits awarded upon email verification, daily login streak rewards, or referral bonuses without viewing if you prefer not to.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>Is TrafiLoop safe for Google AdSense and monetized blogs?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Yes. Traditional traffic exchanges force sites into hidden iframes where Google AdSense flags clickjacking or disables ad impressions. TrafiLoop utilizes a synchronized top-level companion window mode where your website loads naturally with unrestricted JavaScript, real viewability telemetry, and legitimate ad impressions.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>How fast does my campaign start receiving visitors?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Immediately. As soon as you submit your URL and activate your campaign, it enters the priority exchange queue. Active webmasters browsing the exchange will begin viewing your site within seconds.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>What dwell duration should I choose for my website?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                For standard landing pages and squeeze pages, 30 to 45 seconds is optimal. For detailed blog articles and documentation pages, 60 to 120 seconds helps establish exceptional Average Session Duration in Google Analytics 4 and signals high organic content quality to Google Search.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-gradient-to-b from-white to-indigo-50/50 dark:from-obsidian-card dark:to-indigo-950/20 p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>100 Free Starter Credits Included</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Ready to Drive Dwell-Time Verified Traffic?
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto font-medium">
            Join over 1,400 active webmasters exchanging real human dwell-time traffic. Set up your first campaign in under 60 seconds.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dwell-time-protection"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all shadow-sm"
            >
              <span>Learn About Dwell Time SEO</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
