import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { UtmBuilderTool } from '@/components/tools/UtmBuilderTool';
import { CheckCircle2, HelpCircle, ArrowLeft, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free UTM Link Builder for Google Analytics 4 (GA4) | TrafiLoop Tools',
  description:
    'Generate clean, trackable UTM campaign URLs in seconds with our free UTM link builder. Track traffic exchange visits, social shares, and newsletters in Google Analytics 4.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/utm-link-builder',
  },
};

export default function UtmLinkBuilderPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is a UTM link builder used for?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A UTM link builder appends standardized query parameters (utm_source, utm_medium, utm_campaign) to your URL so Google Analytics 4 can accurately attribute where your website visitors came from.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do UTM parameters affect Google Search rankings or create duplicate content?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, as long as your destination pages declare a proper canonical link tag pointing to the clean URL without query strings.',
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
      { '@type': 'ListItem', position: 3, name: 'UTM Link Builder', item: 'https://trafiloop.org/tools/utm-link-builder' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        <div className="space-y-3">
          <Link href="/tools" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Free Marketing Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            UTM Link Builder for Campaign Tracking
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Build clean, error-free tracking URLs for Google Analytics 4 (GA4), Matomo, or Plausible so you always know which traffic source sends the highest engagement and lowest bounce rate.
          </p>
        </div>

        <UtmBuilderTool />

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">How Each UTM Parameter Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              ['utm_source', 'Identifies the platform sending visitors, such as trafiloop, newsletter, or pinterest.'],
              ['utm_medium', 'Defines the marketing channel, such as referral, social, email, or cpc.'],
              ['utm_campaign', 'Labels the specific promotion, blog launch, or test campaign for side-by-side reports.'],
              ['utm_content', 'Optional tag distinguishing two links pointing to the same URL (e.g., top_button vs footer).'],
            ].map(([param, desc]) => (
              <div key={param} className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border space-y-1">
                <div className="flex items-center gap-1.5 font-mono font-bold text-brand">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{param}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          {faqSchema.mainEntity.map((faq, idx) => (
            <div key={idx} className="p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-1.5">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                <span>{faq.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pl-6">{faq.acceptedAnswer.text}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-white/10 text-xs font-bold">
          <Link href="/tools/cpm-cpc-ctr-calculator" className="text-brand hover:underline flex items-center gap-1">
            Try Free CPM, CPC &amp; CTR Calculator <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/tools/website-traffic-calculator" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            Open Website Traffic Estimator <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
