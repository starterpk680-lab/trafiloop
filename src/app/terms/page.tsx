import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { ShieldCheck, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service — TrafiLoop.org',
  description: 'Terms of Service and legal usage rules for participating in the TrafiLoop.org human traffic exchange network.',
  alternates: {
    canonical: 'https://trafiloop.org/terms',
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4 border-b border-slate-200 dark:border-white/10 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-bold border border-brand/20">
            <FileText className="w-3.5 h-3.5" />
            <span>Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500 font-mono">
            Last Updated: January 1, 2026 • Effective Date: January 1, 2026
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            By creating an account, browsing campaigns, or submitting URLs to TrafiLoop.org (&quot;TrafiLoop&quot;, &quot;the Service&quot;),
            you agree to be bound by these Terms of Service. If you do not agree to these terms, you must not use or access the platform.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">2. Genuine Human Traffic & Anti-Bot Mandate</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop is engineered exclusively for genuine human web discovery and dwell-time exchange. The use of automated scripts,
            headless browsers (Puppeteer, Playwright, Selenium), macro tools, proxies, emulators, or multi-tab bot farms is strictly
            prohibited and will result in permanent account termination, forfeiture of all wallet credits, and IP blacklisting.
          </p>
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500" />
            <p className="font-semibold leading-relaxed">
              Every exchange session is cryptographically signed and continuously verified with active-tab focus monitoring.
              Any attempt to bypass dwell-time verification triggers immediate fraud reporting and account suspension.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">3. Prohibited Content & URL Regulations</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Users may submit URLs to their personal websites, blogs, YouTube videos, and social profiles. You agree not to submit:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium pl-4 list-disc">
            <li>Malware, spyware, ransomware, keyloggers, or phishing landing pages.</li>
            <li>Content that breaks out of iframes (frame-busting scripts) without using our companion window mode.</li>
            <li>URL shorteners (e.g. bit.ly, tinyurl, t.co) designed to obfuscate the final destination.</li>
            <li>Adult content, pornography, hate speech, illegal drug promotion, or copyrighted piracy materials.</li>
            <li>Websites hosting forced automatic file downloads or deceptive pop-under networks.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">4. Credit Economy, Escrow & Refund Policy</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop credits (&quot;Coins&quot;) are digital platform tokens earned through reciprocal browsing or daily streaks.
            Credits have no real-world fiat monetary value and cannot be redeemed for fiat currency. Escrow allocations for active
            campaigns are locked until delivery or manual campaign cancellation by the campaign creator.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">5. Account Termination</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop reserves the right to suspend or terminate any account found engaging in multi-account farming, self-referral
            manipulation, disposable email registration, or community scam reports without prior notice.
          </p>
        </section>

        <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
          <Link href="/privacy" className="text-brand hover:underline">Read Privacy Policy &rarr;</Link>
          <Link href="/traffic-policy" className="text-brand hover:underline">Read Exchange Traffic Policy &rarr;</Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
