import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { TrafficEstimatorTool } from '@/components/tools/TrafficEstimatorTool';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Website Traffic Estimator & Calculator (Monthly Views & Visitors) | TrafiLoop',
  description:
    'Calculate monthly unique visitors, website views, and blog traffic in seconds with our 100% free Website Traffic Estimator & Calculator. Instant results, no sign-up required.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/website-traffic-calculator',
  },
  openGraph: {
    title: 'Free Website Traffic Estimator & Calculator | TrafiLoop',
    description:
      'Estimate unique visitors per month, website pageviews, search CTR traffic, and blog revenue potential free online.',
    url: 'https://trafiloop.org/tools/website-traffic-calculator',
    type: 'website',
  },
};

export default function WebsiteTrafficCalculatorPage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TrafiLoop Free Website Traffic Estimator & Calculator',
    url: 'https://trafiloop.org/tools/website-traffic-calculator',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All Modern Web Browsers',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
    featureList: [
      'Unique Visitors Per Month Calculator',
      'Website Views & Pageviews Calculator',
      'Blog Traffic & Search Volume Estimator',
      'Dwell Hours & Ad Spend Equivalent Calculator',
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How do you calculate website traffic and unique visitors per month?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Multiply your average daily unique visitors by 30 to find monthly unique visitors, then multiply by your average pages per session to estimate total monthly website views. For SEO forecasting, multiply monthly keyword search volume by expected click-through rate (CTR).',
        },
      },
      {
        '@type': 'Question',
        name: 'Is this website traffic estimator and blog traffic calculator free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, TrafiLoop’s website traffic calculator is 100% free to use online with instant calculations and no registration required.',
        },
      },
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://trafiloop.org/' },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://trafiloop.org/tools' },
      { '@type': 'ListItem', position: 3, name: 'Website Traffic Calculator & Estimator', item: 'https://trafiloop.org/tools/website-traffic-calculator' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        <div className="space-y-3 max-w-3xl">
          <Link href="/tools" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Free Marketing Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Website Traffic Estimator &amp; Monthly Views Calculator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Instantly calculate unique visitors per month, forecast blog views from search volume and CTR, measure total human dwell hours, and estimate equivalent ad spend savings.
          </p>
        </div>

        <TrafficEstimatorTool />

        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            How to Calculate Web Traffic &amp; Estimate Blog Growth
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Receiving 1,000 automated 2-second hits creates noise in server logs and zero real readership. Measuring unique visitors per month alongside average pages per visit and human dwell duration lets you accurately forecast both audience growth and ad monetization potential.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Track exact referral quality by pairing campaigns with our Google Analytics UTM Generator.</span>
            </div>
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Test landing page retention with real 30s–120s human sessions via our 100-credit free trial.</span>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          {faqSchema.mainEntity.map((faq, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-1.5"
            >
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>{faq.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pl-6">
                {faq.acceptedAnswer.text}
              </p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs font-bold">
          <Link href="/tools/utm-link-builder" className="text-brand hover:underline flex items-center gap-1">
            Open Google Analytics UTM Generator <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/website-traffic-exchange" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            Explore Website Traffic Exchange <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
