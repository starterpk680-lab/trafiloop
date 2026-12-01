import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { TrafficEstimatorTool } from '@/components/tools/TrafficEstimatorTool';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Website Traffic Calculator & Online Traffic Estimator | TrafiLoop',
  description:
    'Estimate monthly website visitors, total pageviews, human dwell hours, and equivalent ad budget savings with our free website traffic calculator.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/website-traffic-calculator',
  },
};

export default function WebsiteTrafficCalculatorPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://trafiloop.org/' },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: 'https://trafiloop.org/tools' },
      { '@type': 'ListItem', position: 3, name: 'Website Traffic Calculator', item: 'https://trafiloop.org/tools/website-traffic-calculator' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        <div className="space-y-3 max-w-3xl">
          <Link href="/tools" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Free Marketing Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Website Traffic Calculator &amp; Engagement Estimator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Model your site’s monthly pageviews, accumulated human dwell time, and marketing cost savings before launching a new blog or traffic campaign.
          </p>
        </div>

        <TrafficEstimatorTool />

        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Why Dwell Time Matters More Than Raw Hit Counts
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Receiving 1,000 automated 2-second hits creates noise in server logs and zero real readership. Measuring total human dwell hours alongside clean Google Analytics 4 engagement metrics helps you spot which pages actually hold visitor attention.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Track exact referral quality by pairing campaigns with our UTM Link Builder.</span>
            </div>
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>Test landing page headlines with real 30s–120s human sessions on TrafiLoop.</span>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs font-bold">
          <Link href="/tools/utm-link-builder" className="text-brand hover:underline flex items-center gap-1">
            Open UTM Link Builder <ArrowRight className="w-3.5 h-3.5" />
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
