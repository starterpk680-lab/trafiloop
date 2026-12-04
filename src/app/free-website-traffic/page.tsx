import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import {
  Globe,
  ShieldCheck,
  Clock,
  Repeat,
  Coins,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  HelpCircle,
  Zap,
  BookOpen,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Free Website Traffic Trial (100 Credits) — Promote Your Website Free | TrafiLoop',
  description:
    'Get a free website traffic trial with 100 starter credits—no credit card needed. Promote your website or blog for free with 1:1 human visitor exchange and active dwell verification.',
  alternates: {
    canonical: 'https://trafiloop.org/free-website-traffic',
  },
  openGraph: {
    title: 'Free Website Traffic Trial (100 Credits) — Promote Your Website Free | TrafiLoop',
    description:
      'Get a free website traffic trial with 100 starter credits—no credit card needed. Promote your website or blog for free with 1:1 human visitor exchange and active dwell verification.',
    url: 'https://trafiloop.org/free-website-traffic',
    type: 'website',
  },
};

export default function FreeWebsiteTrafficPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does the TrafiLoop free website traffic trial work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Every new verified account receives a free website traffic trial with 100 starter credits—no credit card required. You can launch a discovery campaign immediately or earn unlimited additional credits via 1:1 manual peer visits.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I promote my website for free without paying for ads?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Create a free account on TrafiLoop.org, verify your email to unlock 100 free starter credits, and submit your website or blog URL. Peer members visit your site in top-level browser tabs for 15s to 180s of active dwell time.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is a manual free hits exchange safer for blogs and Google AdSense than autosurf?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Unlike automated autosurf iframe bots, TrafiLoop is a manual traffic exchange that uses real human browsers, blocks disposable emails, enforces 15s to 180s active-tab focus, and avoids hidden iframes.',
        },
      },
      {
        '@type': 'Question',
        name: 'What types of websites can use TrafiLoop to increase website visitors free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can promote blogs (Blogger, WordPress, Substack), small business websites, SaaS landing pages, portfolios, and content sites that comply with our safety policy.',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-16 w-full">
        {/* Hero */}
        <section className="text-center space-y-5 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Free Website Promotion • Zero Ad Spend Required</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Get Free Website Traffic Without Advertising
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Looking for websites that send free traffic to your blog, store, or new landing page? TrafiLoop is a peer-to-peer{' '}
            <strong>free traffic exchange platform</strong> where webmasters exchange verified human visits—never instant-bounce bots.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-xs sm:text-sm font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Claim 100 Free Credits Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/website-traffic-exchange"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              Explore Traffic Exchange Engine
            </Link>
          </div>
        </section>

        {/* 3 Core Benefits */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Repeat className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
              Free Visitor Exchange Platform
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Use our 1:1 reciprocal exchange to get free website hits whenever you explore other creator pages—zero coin balance required.
            </p>
          </div>

          <div className="p-6 rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
              100 Free Starter Credits
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              New accounts receive 100 free starter credits after email verification plus escalating daily streak bonuses to increase website visitors free.
            </p>
          </div>

          <div className="p-6 rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white">
              Anti-Bounce Dwell Verification
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every visit enforces 15s to 180s active-tab focus so your bounce rate stays low while growing your blog or small business visibility.
            </p>
          </div>
        </section>

        {/* How to Promote a Website Without Paying */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-10 space-y-6 shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold text-brand uppercase tracking-wider">Step-by-Step Blueprint</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How to Promote a Website Without Paying
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Whether you run a new WordPress blog, Blogger publication, or small business showcase, follow this workflow to drive traffic to a new website right away:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            {[
              'Register in 30 seconds and verify your email to unlock +100 Free Credits automatically.',
              'Launch your first campaign in My Website Campaigns (site verification is optional!).',
              'Choose 30s, 60s, or 120s mandatory dwell duration to maximize visitor reading time.',
              'Earn endless free hits by visiting community sites or claiming daily 7-day login streaks.',
            ].map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-700 dark:text-slate-300 font-medium">{step}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold">
            <Link href="/blog/how-to-get-more-website-traffic-without-advertising" className="text-brand hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read: 11 Ways to Get Free Website Traffic Without Ads &rarr;</span>
            </Link>
            <Link href="/blog/best-free-traffic-exchange-sites-for-beginners" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Compare: Best Free Traffic Exchange Sites for Beginners &rarr;</span>
            </Link>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center">
            Free Website Traffic FAQ
          </h2>
          <div className="space-y-3">
            {faqSchema.mainEntity.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card space-y-2"
              >
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-brand shrink-0" />
                  <span>{item.name}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                  {item.acceptedAnswer.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Practical Attribution & Use Cases */}
        <section className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              How Publishers Measure &amp; Maximize Free Website Traffic
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Sending human visitors is only half of the equation—measuring engagement in Google Analytics 4 (GA4) ensures you know which headlines and landing pages hold attention best. Before launching your 100-credit starter campaign, pair TrafiLoop with our free webmaster utilities:
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white">1. Tag Campaign URLs</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Generate clean GA4 campaign tags (`utm_source=trafiloop`, `utm_medium=exchange`) to track exact dwell time per article.
              </p>
              <Link href="/tools/utm-link-builder" className="text-brand font-bold hover:underline inline-flex items-center gap-1">
                Open UTM Generator <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white">2. Forecast Traffic &amp; Ad Savings</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Estimate monthly pageviews, human dwell hours, and how much equivalent Google Ads budget you save using peer exchange.
              </p>
              <Link href="/tools/website-traffic-calculator" className="text-brand font-bold hover:underline inline-flex items-center gap-1">
                Open Traffic Estimator <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white">3. Read Free Promotion Playbooks</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Combine peer visitor exchange with long-tail SEO, Pinterest boards, and small-business directories for compounding traffic.
              </p>
              <Link href="/blog/how-to-promote-a-website-for-free" className="text-brand font-bold hover:underline inline-flex items-center gap-1">
                Read Free Promotion Guide <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
