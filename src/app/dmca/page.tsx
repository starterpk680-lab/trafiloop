import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { ShieldAlert, Mail, CheckCircle2 } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DMCA & Abuse Takedown Policy — TrafiLoop.org',
  description:
    'Digital Millennium Copyright Act (17 U.S.C. § 512) notice procedures, counter-notifications, and malicious URL takedown protocols for TrafiLoop.org.',
  alternates: {
    canonical: 'https://trafiloop.org/dmca',
  },
};

export default function DmcaPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4 border-b border-slate-200 dark:border-white/10 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-500/20">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Intellectual Property & Abuse</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            DMCA & Abuse Takedown Policy
          </h1>
          <p className="text-xs text-slate-500 font-mono">
            TrafiLoop.org Copyright Infringement & Malicious Content Mitigation Procedures
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">1. Safe Harbor Commitment</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop.org operates as a service provider transmitting user-submitted URLs between participating web publishers.
            In accordance with 17 U.S.C. § 512 (DMCA Safe Harbor), TrafiLoop respects the intellectual property rights of creators
            and responds promptly to valid copyright infringement and abuse notices.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">2. Submitting a DMCA Notice</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            To submit an intellectual property violation claim regarding a campaign link circulating within TrafiLoop, provide a written communication containing:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium pl-4 list-disc">
            <li>Identification of the copyrighted work claimed to have been infringed.</li>
            <li>The exact URL of the offending campaign or target website hosted on or routed through TrafiLoop.</li>
            <li>Your contact information including legal name, postal address, telephone number, and valid email.</li>
            <li>A statement that you have a good faith belief that use of the material is not authorized by the copyright owner.</li>
            <li>A statement under penalty of perjury that the information in the notification is accurate and that you are authorized to act on behalf of the owner.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">3. Designated Copyright & Abuse Agent</h2>
          <div className="rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 p-6 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Mail className="w-4 h-4 text-brand" />
              <span>Contact TrafiLoop Trust & Safety:</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              Email: abuse@trafiloop.org / legal@trafiloop.org<br />
              Attn: TrafiLoop Copyright Agent<br />
              Response SLA: Within 24-48 business hours
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">4. Malicious URL Quarantine &amp; Domain Opt-Out</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            If you encounter phishing, malware, or illicit URLs, you can immediately flag them using the &quot;Report Scam&quot; flag
            inside the active viewer window. Our automated circuit-breaker automatically isolates URLs receiving 3+ reports within one hour,
            instantly freezing the campaign and escalating to our human moderation team. Website owners who do not wish their domain to appear in the exchange can also submit an immediate opt-out request via our{' '}
            <Link href="/block-domain" className="text-brand font-bold hover:underline">Domain Opt-Out Blocklist</Link>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">5. Counter-Notification Process (17 U.S.C. § 512(g))</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            If you believe a website campaign you submitted was disabled due to mistake or misidentification, you may send a written counter-notification to our designated agent containing your contact details, identification of the removed URL, a statement under penalty of perjury that the removal was mistaken, and consent to federal court jurisdiction.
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
