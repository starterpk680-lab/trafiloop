import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { UtmBuilderTool } from '@/components/tools/UtmBuilderTool';
import { CheckCircle2, HelpCircle, ArrowLeft, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Google Analytics UTM Generator & Tracking Link Builder (GA4) | TrafiLoop',
  description:
    'Generate Google Analytics UTM codes and trackable campaign URLs in seconds. 100% free GA4 UTM builder & tracking link generator with presets and 1-click copy—no login needed.',
  alternates: {
    canonical: 'https://trafiloop.org/tools/utm-link-builder',
  },
  openGraph: {
    title: 'Free Google Analytics UTM Generator & Link Builder (GA4) | TrafiLoop',
    description:
      'Create clean, lowercase GA4 UTM tracking URLs for ads, social posts, emails, and traffic exchanges in one click.',
    url: 'https://trafiloop.org/tools/utm-link-builder',
    type: 'website',
  },
};

export default function UtmLinkBuilderPage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TrafiLoop Google Analytics UTM Link Generator',
    url: 'https://trafiloop.org/tools/utm-link-builder',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All Modern Web Browsers',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
    featureList: [
      'GA4 UTM Code Generator (utm_source, utm_medium, utm_campaign, utm_id, utm_term, utm_content)',
      'Auto-lowercase formatting to prevent split Google Analytics reports',
      'Instant 1-Click Presets & Clipboard Copy',
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does a Google Analytics UTM generator work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A Google Analytics UTM code generator appends tracking tags (utm_source, utm_medium, utm_campaign, utm_id) to your destination URL so Google Analytics 4 automatically groups your clicks and traffic acquisition reports.',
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
      { '@type': 'ListItem', position: 3, name: 'Google Analytics UTM Link Builder', item: 'https://trafiloop.org/tools/utm-link-builder' },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        <div className="space-y-3">
          <Link href="/tools" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Free Marketing Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Google Analytics UTM Generator &amp; Tracking Link Builder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Build clean, GA4-compliant UTM tracking URLs in seconds. Measure exactly which ads, social channels, newsletters, and referral exchanges send engaged visitors.
          </p>
        </div>

        <UtmBuilderTool />

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">How Each Google Analytics UTM Parameter Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              ['utm_source', 'Identifies the platform sending visitors, such as google, trafiloop, newsletter, or pinterest.'],
              ['utm_medium', 'Defines the marketing channel, such as cpc, referral, social, or email.'],
              ['utm_campaign', 'Labels the specific promotion, blog launch, or test campaign for side-by-side GA4 reports.'],
              ['utm_id & utm_content', 'Tracks your official GA4 Campaign ID or distinguishes A/B link placements (e.g., header_cta vs footer).'],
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
