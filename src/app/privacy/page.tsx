import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { Shield, Lock, Eye, Server } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — TrafiLoop.org',
  description: 'Privacy Policy and data protection practices on TrafiLoop.org human traffic exchange network.',
  alternates: {
    canonical: 'https://trafiloop.org/privacy',
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4 border-b border-slate-200 dark:border-white/10 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
            <Shield className="w-3.5 h-3.5" />
            <span>Data Protection & Privacy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 font-mono">
            Last Updated: January 1, 2026 • Compliant with GDPR & CCPA
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">1. Information We Collect</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop collects only the minimal data strictly required to maintain the integrity of our human traffic exchange:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium pl-4 list-disc">
            <li><strong>Account Information:</strong> Username, email address, password hash, and optional profile bio.</li>
            <li><strong>Session & Verification Data:</strong> One-way cryptographic session nonces, accumulated active dwell seconds, and heartbeat timestamps.</li>
            <li><strong>Anti-Abuse Hashes:</strong> One-way SHA-256 hashes of client IP addresses and client-side device attributes used exclusively to block multi-account self-referrals and automated bot farms.</li>
            <li><strong>Website Destination URLs:</strong> Target web links submitted by campaign creators for exchange routing.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">2. How We Use Your Data</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            We use your data solely to:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium pl-4 list-disc">
            <li>Verify dwell time and disburse credits accurately to your wallet.</li>
            <li>Prevent double-spending, race-condition credit duplication, and bot fraud.</li>
            <li>Enforce 24-hour per-campaign cooldowns and daily view caps.</li>
            <li>Deliver in-app notices regarding campaign completion, auto-pauses, or security updates.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">3. Third-Party Scripts & Advertising</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            We do NOT sell, lease, or monetize your personal information to data brokers. Third-party advertising (e.g. Google AdSense)
            is isolated exclusively to public, content-rich marketing routes (e.g. homepage, guides, documentation) and is strictly stripped
            from our active surf viewer stage and authenticated dashboard to safeguard network compliance.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">4. Cookies & Local Storage</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            We use HTTP-only, secure authentication cookies and local storage tokens strictly for session state management and theme preferences.
            No persistent tracking beacons or cross-site tracking cookies are utilized.
          </p>
        </section>

        <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
          <Link href="/terms" className="text-brand hover:underline">&larr; Return to Terms of Service</Link>
          <Link href="/traffic-policy" className="text-brand hover:underline">Read Exchange Traffic Policy &rarr;</Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
