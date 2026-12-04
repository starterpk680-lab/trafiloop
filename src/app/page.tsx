import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { ViewerSimulator } from '@/components/ui/ViewerSimulator';
import { VerifiedPublishersShowcase } from '@/components/home/VerifiedPublishersShowcase';
import { JsonLd } from '@/components/seo/JsonLd';
import { BLOG_POSTS } from '@/lib/blog-posts';
import {
  Globe,
  ShieldCheck,
  Zap,
  Repeat,
  Coins,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  Lock,
  TrendingUp,
  BarChart3,
  HelpCircle,
  Eye,
  Check,
  X,
  BookOpen,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'TrafiLoop — Free Website Traffic Exchange & Visitor Discovery Platform',
  description:
    'Get free website traffic on TrafiLoop.org — a dwell-time verified traffic exchange platform. Exchange website visitors, get free website hits, and promote your website for free without bots.',
  alternates: {
    canonical: 'https://trafiloop.org/',
  },
  openGraph: {
    title: 'TrafiLoop — Free Website Traffic Exchange & Visitor Discovery Platform',
    description:
      'Get free website traffic on TrafiLoop.org — a dwell-time verified traffic exchange platform. Exchange website visitors, get free website hits, and promote your website for free without bots.',
    url: 'https://trafiloop.org/',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <JsonLd />
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-20 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand/10 dark:bg-brand/20 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-brand/10 border border-indigo-200 dark:border-brand/30 text-indigo-700 dark:text-brand-light text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            <span>Anti-Bounce Certified • High-Retention Website Traffic Exchange</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Real Human Website Traffic.{' '}
            <span className="bg-gradient-to-r from-brand via-indigo-600 to-emerald-600 dark:from-brand-light dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Zero Bots. Pure Dwell Time.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Looking for how to get more website traffic without paying for ads? TrafiLoop is a modern{' '}
            <strong className="font-semibold text-slate-800 dark:text-slate-100">free traffic exchange platform</strong>{' '}
            enforcing active-tab visibility monitoring and 15s–180s dwell verification so real visitors actually read your site—safe for Google AdSense, Blogger, WordPress, and custom domains.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              prefetch={true}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Get 100 Free Starter Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?redirect=/app/watch"
              prefetch={true}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Explore Live Website Feed</span>
            </Link>
          </div>

          {/* Social Proof Badges */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-semantic-emerald" /> 100% Anti-Bounce Certified
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-500" /> Dwell-Time Enforced (15s–180s)
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-sky-500" /> Google AdSense & Blogger Ready
            </span>
            <Link
              href="/register?redirect=/app/views-for-views"
              className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Repeat className="w-4 h-4 text-indigo-500" /> 1:1 Zero-Coin Reciprocal Loop
            </Link>
          </div>
        </div>

        {/* Interactive Live Dwell & Exchange Viewer Showcase */}
        <div className="max-w-4xl mx-auto mt-14">
          <ViewerSimulator />
        </div>
      </section>

      {/* 4 Pillars of Organic Website Traffic Exchange */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-canvas/60">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Engineered for Webmasters</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Why Real Webmasters Choose TrafiLoop Over Traditional Traffic Exchanges
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium">
              Most traffic exchanges send automated bot pings that instantly bounce and trigger search engine penalties. TrafiLoop is architected specifically to maximize dwell time, engagement metrics, and organic search authority.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Anti-Bounce Dwell Guard */}
            <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-card p-6 space-y-4 hover:border-sky-500/50 transition-all shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-sky-500/30">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Enforced Dwell Time (15s–180s)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Choose mandatory viewing durations from 15 to 180 seconds. Visitors must keep the window actively focused. Tab-switching immediately pauses the countdown.
              </p>
              <div className="pt-2 text-xs font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Cuts Bounce Rate Below 25%</span>
              </div>
            </div>

            {/* 2. Google AdSense & Monetized Mode */}
            <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-card p-6 space-y-4 hover:border-emerald-500/50 transition-all shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Google AdSense Safe</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Our dual-rendering engine pairs an in-page viewer stage with a synchronized companion window so top-level Google Ads render 100% genuine impressions safely.
              </p>
              <div className="pt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero Clickjacking Penalties</span>
              </div>
            </div>

            {/* 3. Real Browser Behavior */}
            <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-card p-6 space-y-4 hover:border-amber-500/50 transition-all shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">100% Real Human Browsers</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Strict disposable-email blocks, cryptographic session nonces, and browser fingerprint verification prevent automated headless scripts and proxy bots entirely.
              </p>
              <div className="pt-2 text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Real User-Agent Signatures</span>
              </div>
            </div>

            {/* 4. Organic SEO Boost */}
            <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-card p-6 space-y-4 hover:border-indigo-500/50 transition-all shadow-sm dark:shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Average Session Duration</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Google&apos;s ranking algorithms heavily favor pages with high dwell time. Consistent 30s–180s visits signal high content quality to Google Search Console and Analytics.
              </p>
              <div className="pt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Signals Quality Content</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Economy Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Dual Economic Architecture</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Two Ways to Grow Your Website Traffic
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto font-medium">
              Choose zero-coin community reciprocity, or launch high-velocity credit campaigns funded directly from your balance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* Mode 1: 1:1 Reciprocal Loop */}
            <div className="rounded-3xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50/60 to-white dark:from-indigo-950/20 dark:to-obsidian-card p-8 flex flex-col justify-between space-y-6 shadow-sm dark:shadow-none">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 text-xs font-bold">
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Zero Coin Cost</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  1:1 Reciprocal Loop (&quot;Views-for-Views&quot;)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  Designed for pure webmaster community reciprocity. For every website you visit and explore for its required dwell time, you earn an automatic 1:1 return delivery credit. Another participating webmaster will view your website in return. Net coin balance change is strictly 0.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 font-semibold pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>No deposit or wallet spend needed</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Automated reciprocal delivery matching</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Equal stay duration exchange parity</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register?redirect=/app/views-for-views"
                prefetch={true}
                className="w-full py-3 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white text-center transition-all shadow-md shadow-indigo-950/20 hover:scale-[1.01]"
              >
                Start 1:1 Reciprocal Loop
              </Link>
            </div>

            {/* Mode 2: Credit-Paid Mode */}
            <div className="rounded-3xl border border-amber-200 dark:border-amber-500/30 bg-gradient-to-br from-amber-50/60 to-white dark:from-amber-950/20 dark:to-obsidian-card p-8 flex flex-col justify-between space-y-6 shadow-sm dark:shadow-none">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-bold">
                  <Coins className="w-3.5 h-3.5" />
                  <span>Asymmetric Coin Economy</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Credit-Paid Website Campaigns
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  Guaranteed immediate volume on demand. Fund your campaign with credits earned from viewing other sites, daily login rewards, or referral bonuses. Total campaign cost is locked in escrow and released per verified visitor.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 font-semibold pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Immediate on-demand delivery velocity</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Escrow protected payout safety</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Custom rewards (10 to 50 coins per visit)</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/register?redirect=/app/watch"
                prefetch={true}
                className="w-full py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white text-center transition-all shadow-md shadow-brand/20 hover:scale-[1.01]"
              >
                Enter Visit to Earn Queue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Publishers & Top Authentic Webmasters Showcase */}
      <VerifiedPublishersShowcase />

      {/* Comparison Matrix Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-canvas/60">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Direct Comparison</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              TrafiLoop vs Traditional Bot Traffic Exchanges
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto font-medium">
              See why real webmasters trust TrafiLoop&apos;s anti-bounce architecture.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas">
                  <th className="py-4 px-6 font-extrabold text-slate-900 dark:text-white">Feature & Signal</th>
                  <th className="py-4 px-6 font-extrabold text-brand">TrafiLoop.org</th>
                  <th className="py-4 px-6 font-extrabold text-slate-500">Generic Auto-Surfs & Bots</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Dwell Time Guarantee</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> 15s to 180s Enforced
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> 1-3 seconds (Instant Bounce)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Active Tab Focus Monitoring</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Pauses on Tab Switch
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> None (Runs Hidden in Background)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Google AdSense Safety</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Top-Level Window Sync (100% Safe)
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Hidden Iframes (Ad Disablement Risk)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Server Heartbeat Verification</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> 5-Second Cryptographic Checks
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Fake Client Timers
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">1:1 Zero-Coin Reciprocal Loop</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Fully Supported (Zero Coin Cost)
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Forced Paywalls / Expensive Credits
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Authoritative FAQ Section (Matches FAQPage Schema) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Frequently Asked Questions</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Everything You Need to Know About Website Traffic Exchange
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
              Transparent answers regarding Google AdSense safety, dwell times, and organic SEO performance.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>Is TrafiLoop website traffic exchange safe for Google AdSense?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Yes. Traditional traffic exchanges frame websites inside restrictive iframes where Google AdSense intentionally disables ads or flags suspicious framing. TrafiLoop includes a dedicated top-level companion window mode where your site renders normally in the user&apos;s active browser with full JavaScript execution, viewability metrics, and valid ad impressions.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>How does anti-bounce dwell time help my search engine rankings?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Search engines such as Google track Average Session Duration and Bounce Rate through Chrome browser telemetry and Google Analytics. When visitors immediately leave a site within 1 to 2 seconds, Google detects poor content quality. TrafiLoop enforces 15s to 180s of active focus, signaling high visitor engagement to search algorithms.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>What is the difference between 1:1 Reciprocal and Credit-Paid campaigns?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                In 1:1 Reciprocal mode (&quot;Views-for-Views&quot;), every website you view earns you a direct return visit from another webmaster at zero coin cost. In Credit-Paid mode, you spend earned credits (from viewing sites or referrals) to receive immediate on-demand visitors without waiting for a direct 1:1 match.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>Can I promote Blogger, WordPress, and custom domain sites?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Yes! TrafiLoop seamlessly supports Blogspot/Blogger publications, custom WordPress installations, Shopify stores, Substack publications, Webflow landing pages, and custom domain portfolio sites.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>How does active-tab focus monitoring prevent cheating?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                The TrafiLoop viewer binds directly to the HTML5 Page Visibility API and browser window focus events. If a user switches to another tab, minimizes the window, or leaves, the countdown pauses instantly. Credits are only released when the full duration is verified by server-side heartbeats.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>How do I get free starter credits to test TrafiLoop?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Every newly registered user with a verified email automatically receives 100 Free Starter Credits instantly added to their balance. You can also claim daily login streak rewards and earn 50 bonus credits per referred creator.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Growth, SEO & Free Traffic Resource Hub */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-canvas/60">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Free Traffic &amp; SEO Guides</span>
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                Learn How to Drive Traffic &amp; Promote Your Website Free
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                Practical playbooks covering website traffic exchange for beginners, free traffic sources for bloggers, beginner SEO tips, and free online marketing tools.
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand hover:underline shrink-0"
            >
              <span>Browse All Growth Guides</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-card p-6 flex flex-col justify-between space-y-4 hover:border-brand/50 transition-all shadow-sm dark:shadow-none"
              >
                <div className="space-y-2.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand border border-brand/20">
                    {post.category}
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-brand transition-colors leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <span className="text-xs font-bold text-brand inline-flex items-center gap-1">
                  Read full guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-obsidian-border bg-gradient-to-b from-transparent to-indigo-50/50 dark:to-indigo-950/20">
        <div className="max-w-4xl mx-auto rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready in under 60 seconds</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Start Driving Dwell-Time Verified Website Visitors Today
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto font-medium">
            Join thousands of real webmasters exchanging authentic dwell-time traffic. Claim your 100 welcome credits and launch your first website campaign now.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/website-traffic-exchange"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 transition-all shadow-sm"
            >
              <span>Learn About Dwell Time SEO</span>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
