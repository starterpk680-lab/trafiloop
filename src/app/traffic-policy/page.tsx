import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { ShieldCheck, AlertOctagon, CheckCircle2, Eye, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Traffic & AdSense Compliance Policy — TrafiLoop.org',
  description: 'Official rules on Google AdSense compliance, Invalid Traffic (IVT) prevention, and permitted URL submissions on TrafiLoop.org.',
  alternates: {
    canonical: 'https://trafiloop.org/traffic-policy',
  },
};

export default function TrafficPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4 border-b border-slate-200 dark:border-white/10 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AdSense & Network Traffic Rules</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Exchange Traffic & AdSense Policy
          </h1>
          <p className="text-xs text-slate-500 font-mono">
            Mandatory Publisher Standards for Clean, Organic & Compliant Traffic Delivery
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">1. AdSense Monetization & Third-Party Ad Networks</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Google AdSense Program Policies strictly prohibit artificial generation of ad impressions or clicks through traffic exchanges,
            autosurfs, or iframe embedding loops. To protect both TrafiLoop.org and our publishers&apos; advertising accounts, the following
            rules are enforced without exception:
          </p>
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-5 space-y-3 text-xs text-rose-800 dark:text-rose-300">
            <div className="flex items-center gap-2 font-black text-sm">
              <AlertOctagon className="w-4 h-4 text-rose-500" />
              <span>STRICT BAN ON ADSENSE-MONETIZED IFRAMES &amp; MALICIOUS CONTENT</span>
            </div>
            <p className="leading-relaxed font-medium">
              You must NEVER submit a URL that serves live Google AdSense ads directly inside an embedded iframe.
              Any campaign submitted with active Google AdSense tags must utilize our <strong>Tracked Companion Window</strong> mode,
              which opens your website in a full top-level browser tab synchronized with active dwell-time monitoring.
            </p>
            <ul className="list-disc pl-5 space-y-1 font-medium">
              <li><strong>Zero Tolerance for AdSense Exploitation:</strong> Submitting pages with high-density ad units or auto-clicking scripts will lead to immediate account termination.</li>
              <li><strong>Strict Prohibition on Malware &amp; Auto-Downloads:</strong> Any URL attempting drive-by downloads, malware, cryptominers, or phishing is permanently quarantined.</li>
              <li><strong>Prohibited Frame-Busting Scripts:</strong> Sites deploying aggressive frame-breaking or infinite popup loops are auto-blacklisted.</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 text-xs space-y-1">
            <span className="font-bold text-slate-900 dark:text-white">Domain Owner Rights &amp; Opt-Out Protection:</span>
            <p className="text-slate-600 dark:text-slate-400">
              If you are a webmaster and wish to permanently prohibit your domain from ever being added to TrafiLoop campaigns by anyone, you can immediately opt out via our <Link href="/block-domain" className="text-brand font-bold hover:underline">Public Domain Opt-Out Blocklist Page &rarr;</Link>
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">2. Prohibited Artificial Click Generation</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            TrafiLoop is an organic discovery and dwell-time network. We do NOT provide, sell, or allow automated robotic clicks,
            scripted ad clicks, or fraudulent click-through manipulation on third-party ads. Attempting to deploy automated clickers,
            hidden iframes, or clickjackers will trigger instant account suspension, trust score zeroing, and blacklisting.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">3. Dwell-Time Enforcement & Focus Monitoring</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Our proprietary Dwell-Time Engine guarantees authentic traffic quality through:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Active-Tab Visibility API</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Countdown timers freeze immediately if a surfer switches tabs, minimizes their window, or blurs viewport focus.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-brand" />
                <span>Cryptographic Heartbeats</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Delta pings are cryptographically signed and nonced every 3-5s. Time-spoofing is mathematically rejected.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-amber-500" />
                <span>24-Hour Cooldown Cycle</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Each viewer can earn credits from a campaign only once every 24 hours, ensuring diverse unique visitors.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-sky-500" />
                <span>Daily View Limits (150/day)</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Account-level daily caps prevent scripted continuous looping and protect publisher campaign budgets.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">4. Publisher Compliance Checklist</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Before launching a website campaign on TrafiLoop, ensure that:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-medium pl-4 list-disc">
            <li>Your target URL points directly to genuine content, not redirect hops or link shorteners.</li>
            <li>Your site loads over standard HTTPS or HTTP without self-signed SSL errors.</li>
            <li>You have set an appropriate dwell duration (15s - 300s) reflecting your article length.</li>
            <li>If your site blocks framing via <code>X-Frame-Options: DENY</code>, you allow users to view via the synchronized companion window.</li>
          </ul>
        </section>

        <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
          <Link href="/terms" className="text-brand hover:underline">&larr; Return to Terms of Service</Link>
          <Link href="/privacy" className="text-brand hover:underline">Read Privacy Policy &rarr;</Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
