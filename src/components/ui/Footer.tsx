import React from 'react';
import Link from 'next/link';
import { Globe, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-obsidian-border bg-slate-100 dark:bg-obsidian-canvas text-slate-600 dark:text-slate-400 py-12 px-4 sm:px-6 lg:px-8 text-xs transition-colors">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
        <div className="md:col-span-2 space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand flex items-center justify-center text-white shadow-md shadow-brand/20">
              <Globe className="w-4 h-4" />
            </div>
            <span className="font-black text-base text-slate-900 dark:text-white tracking-tight">
              TrafiLoop<span className="text-brand">.org</span>
            </span>
          </Link>
          <p className="text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed font-medium">
            The next-generation organic website traffic exchange and dwell-time network.
            Powered by active-tab visibility monitoring, server cryptographic heartbeats, and anti-bounce dwell enforcement.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-slate-700 dark:text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Anti-Bot Verified</span>
            <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> Sub-100ms SPA</span>
            <span className="flex items-center gap-1.5"><HeartHandshake className="w-4 h-4 text-brand" /> 1:1 Reciprocal Loop</span>
          </div>
        </div>

        <div>
          <h4 className="text-slate-900 dark:text-slate-200 font-black mb-3 tracking-wide">Website Exchange</h4>
          <ul className="space-y-2 font-medium">
            <li><Link href="/website-traffic-exchange" className="hover:text-slate-900 dark:hover:text-white transition-colors">Website Traffic Exchange</Link></li>
            <li><Link href="/free-website-traffic" className="hover:text-slate-900 dark:hover:text-white transition-colors">Free Website Traffic</Link></li>
            <li><Link href="/dwell-time-protection" className="hover:text-slate-900 dark:hover:text-white transition-colors">Anti-Bounce Dwell Guard</Link></li>
            <li><Link href="/how-it-works" className="hover:text-slate-900 dark:hover:text-white transition-colors">How It Works</Link></li>
            <li><Link href="/app/views-for-views" className="hover:text-slate-900 dark:hover:text-white transition-colors">1:1 Reciprocal Loop</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-slate-900 dark:text-slate-200 font-black mb-3 tracking-wide">SEO &amp; Growth Guides</h4>
          <ul className="space-y-2 font-medium">
            <li><Link href="/blog" className="hover:text-slate-900 dark:hover:text-white transition-colors">Traffic &amp; SEO Blog</Link></li>
            <li><Link href="/blog/best-free-traffic-exchange-sites-for-beginners" className="hover:text-slate-900 dark:hover:text-white transition-colors">Best Traffic Exchange Sites</Link></li>
            <li><Link href="/blog/how-to-get-more-website-traffic-without-advertising" className="hover:text-slate-900 dark:hover:text-white transition-colors">Get Free Website Visitors</Link></li>
            <li><Link href="/blog/how-to-promote-a-website-for-free" className="hover:text-slate-900 dark:hover:text-white transition-colors">Promote Website For Free</Link></li>
            <li><Link href="/free-credits" className="hover:text-slate-900 dark:hover:text-white transition-colors">100 Starter Credits</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-slate-900 dark:text-slate-200 font-black mb-3 tracking-wide">Legal & Compliance</h4>
          <ul className="space-y-2 font-medium">
            <li><Link href="/traffic-policy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Exchange Traffic Policy</Link></li>
            <li><Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link></li>
            <li><Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/block-domain" className="hover:text-slate-900 dark:hover:text-white transition-colors">Domain Opt-Out</Link></li>
            <li><Link href="/dmca" className="hover:text-slate-900 dark:hover:text-white transition-colors">DMCA Takedown</Link></li>
            <li><a href="mailto:info@trafiloop.org" className="text-brand font-bold hover:underline transition-colors">Support (info@trafiloop.org)</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-200 dark:border-obsidian-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 dark:text-slate-400 font-medium">
        <p>&copy; {new Date().getFullYear()} TrafiLoop.org. All rights reserved. Peer-to-peer website and creator discovery platform.</p>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/terms" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Terms</Link>
          <Link href="/privacy" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Privacy</Link>
          <Link href="/traffic-policy" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Traffic Policy</Link>
          <Link href="/block-domain" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Domain Opt-Out</Link>
          <Link href="/dmca" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">DMCA</Link>
          <Link href="/login" className="hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">Publisher Sign In</Link>
        </div>
      </div>
    </footer>
  );
}
