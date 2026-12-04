import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { UtmBuilderTool } from '@/components/tools/UtmBuilderTool';
import { AdMetricsCalculators } from '@/components/tools/AdMetricsCalculators';
import { TrafficEstimatorTool } from '@/components/tools/TrafficEstimatorTool';
import {
  Wrench,
  Link2,
  Calculator,
  BarChart3,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Website Traffic & Marketing Tools — UTM, CPM & Traffic Estimator | TrafiLoop',
  description:
    'Free online marketing tools for webmasters and small businesses: build Google Analytics 4 UTM links, calculate CPM, CPC, and CTR, and estimate monthly website traffic.',
  alternates: {
    canonical: 'https://trafiloop.org/tools',
  },
  openGraph: {
    title: 'Free Website Traffic & Marketing Tools — UTM, CPM & Traffic Estimator | TrafiLoop',
    description:
      'Use our free GA4 UTM Link Builder, CPM/CPC/CTR calculators, and website traffic estimator—no sign-up required.',
    url: 'https://trafiloop.org/tools',
    type: 'website',
  },
};

export default function ToolsHubPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://trafiloop.org/' },
      { '@type': 'ListItem', position: 2, name: 'Free Marketing Tools', item: 'https://trafiloop.org/tools' },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free Website Traffic & Online Marketing Tools',
    url: 'https://trafiloop.org/tools',
    description:
      'A free suite of webmaster utilities including a GA4 UTM Link Builder, CPM/CPC/CTR Advertising Calculators, and a Website Traffic Estimator.',
    hasPart: [
      {
        '@type': 'WebApplication',
        name: 'Google Analytics UTM Generator & Tracking Link Builder',
        url: 'https://trafiloop.org/tools/utm-link-builder',
        applicationCategory: 'BusinessApplication',
      },
      {
        '@type': 'WebApplication',
        name: 'CPM, CPC & CTR Calculator',
        url: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator',
        applicationCategory: 'BusinessApplication',
      },
      {
        '@type': 'WebApplication',
        name: 'Website Traffic Estimator & Monthly Views Calculator',
        url: 'https://trafiloop.org/tools/website-traffic-calculator',
        applicationCategory: 'BusinessApplication',
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16 w-full">
        {/* Hero */}
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/10 text-brand border border-brand/20 text-xs font-bold">
            <Wrench className="w-4 h-4" />
            <span>100% Free Webmaster &amp; Analytics Utilities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Free Website Traffic &amp; Marketing Tools
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Plan campaigns, tag incoming referral links for Google Analytics 4, and benchmark paid ad metrics against zero-cost peer visitor exchange—completely free with no sign-up required.
          </p>

          {/* Directory Navigation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
            <Link
              href="/tools/utm-link-builder"
              className="p-4 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card hover:border-brand/50 transition-all space-y-1.5 shadow-xs"
            >
              <div className="flex items-center justify-between text-brand font-extrabold text-xs">
                <span className="flex items-center gap-1.5">
                  <Link2 className="w-4 h-4" /> UTM Link Builder
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Create GA4-ready campaign URLs to measure traffic sources cleanly.
              </p>
            </Link>

            <Link
              href="/tools/cpm-cpc-ctr-calculator"
              className="p-4 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card hover:border-brand/50 transition-all space-y-1.5 shadow-xs"
            >
              <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                <span className="flex items-center gap-1.5">
                  <Calculator className="w-4 h-4" /> CPM / CPC / CTR
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Calculate Cost Per Mille, Cost Per Click, and Click-Through Rate instantly.
              </p>
            </Link>

            <Link
              href="/tools/website-traffic-calculator"
              className="p-4 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card hover:border-brand/50 transition-all space-y-1.5 shadow-xs"
            >
              <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 font-extrabold text-xs">
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4" /> Traffic Estimator
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Forecast monthly pageviews, visitor dwell hours, and ad spend savings.
              </p>
            </Link>
          </div>
        </section>

        {/* Interactive Tool 1 */}
        <section id="utm-builder" className="space-y-4">
          <UtmBuilderTool />
        </section>

        {/* Interactive Tool 2 */}
        <section id="ad-calculators" className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Online Advertising Calculators (CPM, CPC &amp; CTR)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Benchmark campaign efficiency before deciding between paid ads or free peer traffic exchange.
            </p>
          </div>
          <AdMetricsCalculators />
        </section>

        {/* Interactive Tool 3 */}
        <section id="traffic-estimator" className="space-y-4">
          <TrafficEstimatorTool />
        </section>

        {/* Editorial Guide: How to Combine These 3 Free Tools */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-10 space-y-6 shadow-sm">
          <div className="space-y-2 max-w-3xl">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              How to Combine All Three Webmaster Tools for Higher ROI
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Running a website or blog without clear attribution and traffic forecasts leads to guesswork. Whether you rely on organic Google Search, social referrals, or TrafiLoop&apos;s free 1:1 visitor exchange, use this three-step measurement workflow on every campaign:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <span className="text-[11px] font-black text-sky-600 dark:text-sky-400 uppercase tracking-wider">Step 1 • Forecast</span>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Estimate Monthly Traffic Potential</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Use the <Link href="/tools/website-traffic-calculator" className="text-brand font-bold hover:underline">Website Traffic Estimator</Link> to project monthly unique visitors, multi-page views, and equivalent paid search savings before publishing a new cluster.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <span className="text-[11px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">Step 2 • Benchmark</span>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Evaluate CPM, CPC &amp; Search CTR</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Compare paid acquisition costs against free traffic channels with the <Link href="/tools/cpm-cpc-ctr-calculator" className="text-brand font-bold hover:underline">CPM, CPC &amp; CTR Calculator</Link>. Track how lifting your snippet CTR adds clicks without new rankings.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <span className="text-[11px] font-black text-brand uppercase tracking-wider">Step 3 • Attribute</span>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Tag Referral Links for GA4</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Build lowercase, GA4-compliant links in the <Link href="/tools/utm-link-builder" className="text-brand font-bold hover:underline">Google Analytics UTM Generator</Link> so every social post, newsletter, and peer exchange visit shows clean engagement data.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand/10 via-white to-indigo-50/40 dark:from-brand/15 dark:via-obsidian-card dark:to-obsidian-canvas p-8 text-center space-y-4 shadow-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 text-brand text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Put Your Tracked Links to Work</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Send Verified Human Visitors to Your Tagged URLs
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Paste your newly generated UTM link into a free TrafiLoop campaign and watch real 15s–180s dwell-verified sessions arrive in Google Analytics 4.
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/25 transition-all inline-flex items-center gap-2"
            >
              <span>Claim 100 Free Credits</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/blog"
              className="px-5 py-3 rounded-xl text-xs font-bold bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              Read SEO &amp; Traffic Guides
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
