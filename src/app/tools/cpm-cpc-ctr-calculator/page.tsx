import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { AdMetricsCalculators } from '@/components/tools/AdMetricsCalculators';
import { ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free CPM, CPC & CTR Calculator Online | TrafiLoop Marketing Tools',
  description:
    'Calculate Cost Per 1,000 Impressions (CPM), Cost Per Click (CPC), and Click-Through Rate (CTR) online for free. Compare paid ad costs with zero-cost traffic exchange.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator',
  },
};

export default function AdCalculatorsPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://trafiloop.org/' },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://trafiloop.org/tools' },
      { '@type': 'ListItem', position: 3, name: 'CPM, CPC & CTR Calculator', item: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        <div className="space-y-3 max-w-3xl">
          <Link href="/tools" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Free Marketing Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Free CPM, CPC &amp; CTR Calculators Online
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Instantly compute your Cost Per Mille (CPM), Cost Per Click (CPC), and Click-Through Rate (CTR) to evaluate ad profitability and compare paid traffic vs. peer-to-peer visitor exchange.
          </p>
        </div>

        <AdMetricsCalculators />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-500" /> What is CPM?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              CPM stands for Cost Per Mille (thousand impressions). Publishers use RPM/CPM to value ad inventory, while advertisers use it to measure brand awareness cost.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-brand" /> What is a Good CPC?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Paid search CPC often ranges from $0.50 to $5.00+ per visitor. For new blogs without revenue yet, combining free SEO with a 1:1 visitor exchange lowers acquisition cost to $0.00.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-500" /> How to Improve CTR?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Write clear, honest titles and concise meta descriptions matching what searchers actually want to read. Better snippets drive more clicks without needing higher rankings.
            </p>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs font-bold">
          <Link href="/tools/utm-link-builder" className="text-brand hover:underline flex items-center gap-1">
            Open UTM Link Builder <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/free-website-traffic" className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
            Get Free Website Visitors Without Ads <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
