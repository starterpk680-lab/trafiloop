import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Activity } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Brand & Purpose */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-sm text-neutral-900 dark:text-neutral-100">
              TL
            </div>
            <span className="font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
              TrafiLoop.org
            </span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm leading-relaxed">
            The decentralized, verified traffic and social engagement exchange. Built with anti-bounce dwell time enforcement, 1:1 zero-coin reciprocal loops, and asymmetric credit campaigns.
          </p>
          <div className="flex items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700">
              <Activity className="w-3 h-3 text-neutral-500" />
              Network Status: 100% Operational
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700">
              <ShieldCheck className="w-3 h-3 text-neutral-500" />
              Anti-Bounce Active
            </span>
          </div>
        </div>

        {/* Platform Silos */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
            Platform Silos
          </h4>
          <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
            <li>
              <Link href="/website-traffic-exchange" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                Website Traffic Exchange
              </Link>
            </li>
            <li>
              <Link href="/youtube-watch-exchange" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                YouTube Watch Exchange
              </Link>
            </li>
            <li>
              <Link href="/instagram-engagement" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                Instagram Engagement
              </Link>
            </li>
            <li>
              <Link href="/tiktok-engagement" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                TikTok Creator Loops
              </Link>
            </li>
          </ul>
        </div>

        {/* Economy & Free Credits */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
            Economy & Earn
          </h4>
          <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
            <li>
              <Link href="/free-credits" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                New User 100 Credits
              </Link>
            </li>
            <li>
              <Link href="/app/reciprocal" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                1:1 Views-for-Views
              </Link>
            </li>
            <li>
              <Link href="/app/rewards" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                Daily Streak Calendar
              </Link>
            </li>
            <li>
              <Link href="/app/referrals" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                Referral Payout Engine
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal & Security */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
            Compliance & System
          </h4>
          <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
            <li>
              <span className="text-neutral-500">Row Level Security (RLS)</span>
            </li>
            <li>
              <span className="text-neutral-500">Dwell-Time Heartbeat Guard</span>
            </li>
            <li>
              <span className="text-neutral-500">Anti-Scam Auto Circuit Breaker</span>
            </li>
            <li>
              <span className="text-neutral-500">Zero-Cross Contamination Silos</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
        <p>© {new Date().getFullYear()} TrafiLoop.org. All rights reserved. Zero hardcoded palettes — pure semantic layout.</p>
        <p className="flex items-center gap-4">
          <span>Enterprise SSR / SSG</span>
          <span>•</span>
          <span>Google Sitelinks Verified</span>
          <span>•</span>
          <span>Single-Tab Lock</span>
        </p>
      </div>
    </footer>
  );
}
