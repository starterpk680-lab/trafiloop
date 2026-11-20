import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import {
  ShieldCheck,
  Clock,
  Globe,
  TrendingUp,
  Zap,
  Repeat,
  Coins,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Check,
  X,
  HelpCircle,
  Eye,
  Lock,
  Layers,
  BarChart3,
  ExternalLink,
  Cpu,
  AlertTriangle,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Anti-Bounce Dwell-Time Protection — Technical SEO & Retention Engine | TrafiLoop.org',
  description:
    "Discover how TrafiLoop's 3-tier anti-bounce architecture enforces real 15s–180s session duration, eliminates pogo-sticking penalties, and protects Google AdSense monetization.",
  keywords: [
    'dwell time protection',
    'anti-bounce traffic exchange',
    'reduce bounce rate',
    'increase average session duration',
    'pogo sticking seo',
    'google navboost dwell time',
    'google adsense safe traffic',
    'page visibility api focus tracking',
  ],
  alternates: {
    canonical: 'https://trafiloop.org/dwell-time-protection',
  },
};

export default function DwellTimeProtectionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Technical SEO &amp; Search Quality Architecture</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Anti-Bounce Dwell-Time Protection:{' '}
            <span className="bg-gradient-to-r from-emerald-600 via-brand to-indigo-600 dark:from-emerald-400 dark:via-brand-light dark:to-indigo-400 bg-clip-text text-transparent">
              Real Retention Over Fake Hits
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Search engines severely penalize instant 1-second bounces. TrafiLoop&apos;s triple-layer anti-bounce engine binds HTML5 Page Visibility listeners, 5-second cryptographic server heartbeats, and top-level companion windows to guarantee real human engagement on every visit.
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
              href="/how-it-works"
              className="px-6 py-3 rounded-xl text-xs font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all flex items-center gap-2 shadow-sm"
            >
              <Repeat className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>See How It Works</span>
            </Link>
          </div>
        </div>

        {/* The SEO Science of Dwell Time */}
        <section className="space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">The Search Algorithm Reality</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Why Dwell Time is the #1 Quality Metric
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Modern search engines measure user clickstream behavior far beyond keywords and backlinks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">The Pogo-Sticking Penalty</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                When a user clicks your link in search results and immediately returns to the search page within 2 to 5 seconds, Google marks your result as irrelevant. High bounce rates cause rapid ranking declines.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Google NavBoost Signals</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Google&apos;s NavBoost and RankBrain ranking systems measure click satisfaction. When visitors spend 30s to 180s actively engaged, it confirms search intent fulfillment and boosts organic authority.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">GA4 Engagement Time</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                In Google Analytics 4, a session is considered &quot;Engaged&quot; only if it lasts longer than 10 seconds or includes key interactions. TrafiLoop ensures every visit exceeds this threshold by design.
              </p>
            </div>
          </div>
        </section>

        {/* The 3-Tier Anti-Bounce Technology */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-8 sm:p-10 space-y-10 shadow-sm">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              The Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              TrafiLoop&apos;s 3-Tier Dwell Verification Engine
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              How our system enforces authentic human attention and prevents background spoofing.
            </p>
          </div>

          <div className="space-y-8">
            {/* Tier 1 */}
            <div className="flex flex-col md:flex-row gap-6 p-6 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/30">
                <Eye className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase">Tier 01</span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    HTML5 Page Visibility API &amp; Active Focus Lock
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  Our exchange viewer hooks directly into the browser&apos;s native <code className="font-mono text-sky-600 dark:text-sky-400 font-bold">document.visibilityState</code> and <code className="font-mono text-sky-600 dark:text-sky-400 font-bold">window.onblur</code> events. If a user attempts to open the exchange in a background tab or switches to another program, the timer freezes instantaneously. A 45-second visit requires 45 literal seconds of focused screen time.
                </p>
              </div>
            </div>

            {/* Tier 2 */}
            <div className="flex flex-col md:flex-row gap-6 p-6 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Tier 02</span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    5-Second Cryptographic Server Heartbeats
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  Cheating traffic exchanges usually takes the form of client-side JavaScript overrides (e.g., executing scripts in DevTools to fast-forward timers). In TrafiLoop, client timers have zero authority. Every 5 seconds, the client must transmit a stateful encrypted heartbeat nonce. If the server detects duration mismatches or missing heartbeats, the session is invalidated and zero credits are released.
                </p>
              </div>
            </div>

            {/* Tier 3 */}
            <div className="flex flex-col md:flex-row gap-6 p-6 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Tier 03</span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Google AdSense Safe Top-Level Companion Window
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  Traditional traffic exchanges embed websites in small, hidden iframes. This triggers <code className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">X-Frame-Options: SAMEORIGIN</code> blocks, stops Google AdSense scripts from serving legitimate ads, and triggers clickjacking flags. TrafiLoop features an synchronized top-level companion window mode: your site renders normally as a primary window, so full viewability metrics and ad impressions register 100% authentically.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Matrix: TrafiLoop vs Fake Proxy Bots */}
        <section className="space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Comprehensive Comparison
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              TrafiLoop vs Bot Farms &amp; Legacy Auto-Surfs
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Why high-retention dwell verification outperforms automated hits in every metric.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas">
                  <th className="py-4 px-6 font-extrabold text-slate-900 dark:text-white">Verification Dimension</th>
                  <th className="py-4 px-6 font-extrabold text-brand">TrafiLoop.org</th>
                  <th className="py-4 px-6 font-extrabold text-slate-500">Proxy Bot Networks</th>
                  <th className="py-4 px-6 font-extrabold text-slate-500">Legacy Auto-Surfs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Enforced Dwell Time</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> 15s to 180s Guaranteed
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> 0-2s (Instant Exit)
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> 3-5s (Unchecked)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Tab Focus Monitoring</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Pauses on Tab Switch
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Headless / No Focus
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Runs Hidden in Background
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Google AdSense Safety</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Top-Level Window (100% Safe)
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> High Ad Ban Risk
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Disabled by X-Frame-Options
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">Server Heartbeat Nonces</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> 5-Second Cryptographic Checks
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> None
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> Fake Client Timers
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">GA4 Bounce Rate Impact</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Drops Below 20%
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> 90%+ (Severe Penalty)
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-500" /> 80%+ (Unengaged)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Best Practices for Webmasters */}
        <section className="space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Webmaster Playbook</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              How to Maximize Organic Dwell Time on Your Pages
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Combine TrafiLoop&apos;s dwell protection with these on-page optimization principles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Hook Readers in the First 3 Seconds</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                Start with a concise, punchy thesis sentence. Avoid large empty headers or sluggish popups that obstruct viewability.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Optimize Largest Contentful Paint (LCP)</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                Ensure your above-the-fold content loads under 1.8 seconds. Slow load speeds cause immediate visitor frustration before dwell tracking begins.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Scannable Headers &amp; Bullet Points</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                Break lengthy walls of text into digestible H2/H3 subheadings, numbered lists, and interactive elements that encourage natural reading.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Contextual Internal Links</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                Include relevant links to related blog posts. When a visitor navigates deeper into your domain, your site&apos;s session depth and authority multiply.
              </p>
            </div>
          </div>
        </section>

        {/* Technical FAQ */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Technical FAQ</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Questions Regarding Anti-Bounce Dwell Protection
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>Can users open multiple exchange tabs to farm credits?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                No. TrafiLoop enforces a strict single-active-session concurrency lock per user. Furthermore, the Page Visibility API automatically detects if another tab is focused and pauses the timer immediately. Only one campaign can be actively verified at any moment.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>How does TrafiLoop prevent bot networks from spoofing user agents?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Beyond User-Agent validation, our exchange engine performs client browser fingerprinting, verifies browser feature APIs (such as WebGL, Canvas, and AudioContext), and requires active user session authorization with disposable email filters. Headless bots cannot complete the cryptographic heartbeat sequence.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>What happens if my site blocks iframes with X-Frame-Options?</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6 font-normal">
                Our platform automatically detects frame-ancestors and X-Frame-Options response headers. For sites enforcing these headers (such as Blogger, subdomains with strict CSPs, or sites serving Google AdSense), TrafiLoop initiates Tracked External Companion Window mode. Your site opens in a separate, synchronized top-level window where all scripts and ads execute without restriction.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-gradient-to-b from-white to-emerald-50/50 dark:from-obsidian-card dark:to-emerald-950/20 p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anti-Bounce Certified Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Stop Settling for High Bounce Rates
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto font-medium">
            Launch your first website campaign with guaranteed dwell time today. Claim your 100 free welcome credits in under 60 seconds.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Get 100 Free Starter Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/how-it-works"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all shadow-sm"
            >
              <span>Explore How It Works</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
