import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { AdMetricsCalculators } from '@/components/tools/AdMetricsCalculators';
import { ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free CPM, CPC & CTR Calculator Online — Ad Cost & Click Rate Tool | TrafiLoop',
  description:
    'Calculate Cost Per 1,000 Impressions (CPM), Cost Per Click (CPC), and Click-Through Rate (CTR) online for free. Includes formulas, industry benchmarks, and zero-cost traffic exchange comparisons.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator',
  },
  openGraph: {
    title: 'Free CPM, CPC & CTR Calculator Online — Ad Cost & Click Rate Tool | TrafiLoop',
    description:
      'Instantly compute CPM, CPC, and CTR with interactive calculators and benchmark paid ad costs against free peer visitor exchange.',
    url: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator',
    type: 'website',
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

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TrafiLoop Free CPM, CPC & CTR Calculator',
    url: 'https://trafiloop.org/tools/cpm-cpc-ctr-calculator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How do you calculate CPM, CPC, and CTR?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'CPM = (Total Ad Spend / Impressions) × 1,000. CPC = Total Ad Spend / Total Clicks. CTR = (Total Clicks / Impressions) × 100.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between CPM and RPM for bloggers?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'CPM measures what an advertiser pays per 1,000 ad impressions, whereas RPM (Revenue Per Mille) measures how much a publisher earns per 1,000 pageviews or impressions after platform share.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can new sites lower customer acquisition cost when CPC is high?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Pair long-tail SEO guides with free peer-to-peer visitor exchange on TrafiLoop (100 free starter credits plus 1:1 manual reciprocal traffic) so you test landing pages and verify engagement at $0.00 CPC.',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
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
              CPM stands for Cost Per Mille (cost per 1,000 impressions). Publishers track RPM/CPM to value display ad inventory, while advertisers track it to compare brand awareness reach across placements.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-brand" /> What is a Good CPC?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Paid search CPC frequently ranges from $0.50 to $5.00+ per visitor depending on niche competition. For early-stage blogs without monetization yet, pairing SEO with a 1:1 visitor exchange keeps acquisition cost at $0.00.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-2">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-500" /> How to Improve CTR?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Match headline copy directly to searcher intent, use specific numbers or clear outcomes, and eliminate vague wording. Lifting organic Search CTR from 1% to 3% triples traffic with zero additional impressions.
            </p>
          </div>
        </section>

        {/* Formulas, Benchmarks & FAQ Guide */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              CPM, CPC &amp; CTR Formulas and Benchmark Reference
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Understanding the mathematical relationship between impressions, clicks, and spend prevents overpaying for low-converting ad placements:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1.5">
              <h3 className="font-extrabold text-slate-900 dark:text-white">CPM Formula</h3>
              <p className="font-mono text-[11px] text-brand font-bold">CPM = (Total Cost ÷ Impressions) × 1,000</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Typical display ad CPM runs $1.50–$8.00 depending on audience geography (Tier-1 vs. global traffic) and niche intent.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1.5">
              <h3 className="font-extrabold text-slate-900 dark:text-white">CPC Formula</h3>
              <p className="font-mono text-[11px] text-brand font-bold">CPC = Total Cost ÷ Total Clicks</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Effective CPC equals (CPM ÷ 1,000) ÷ CTR. Higher ad relevance lowers CPC automatically in search auctions.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1.5">
              <h3 className="font-extrabold text-slate-900 dark:text-white">CTR Formula</h3>
              <p className="font-mono text-[11px] text-brand font-bold">CTR (%) = (Total Clicks ÷ Impressions) × 100</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Display banners average 0.3%–0.8% CTR, whereas well-targeted Google Search positions average 2%–8%+ CTR.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            {faqSchema.mainEntity.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                <h3 className="font-extrabold text-xs text-slate-900 dark:text-white">{item.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.acceptedAnswer.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs font-bold">
          <Link href="/tools/utm-link-builder" className="text-brand hover:underline flex items-center gap-1">
            Open UTM Link Builder <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/tools/website-traffic-calculator" className="text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1">
            Open Website Traffic Estimator <ArrowRight className="w-3.5 h-3.5" />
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
