'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { StatCards } from '@/components/dashboard/StatCards';
import { DashboardCharts } from '@/components/dashboard/Charts';
import {
  Sparkles,
  ArrowRight,
  Plus,
  Coins,
  History,
  CheckCircle2,
  Lock,
  Flame,
  Gift,
  Globe,
  Mail,
  AlertTriangle,
} from 'lucide-react';

export default function DashboardOverviewPage() {
  const { user, wallet } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-obsidian-border/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {user?.display_name || user?.username}!
            </h1>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand/10 text-brand border border-brand/20">
              Verified Webmaster
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Exchange 100% human dwell-time verified website traffic with sub-100ms real-time verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/app/campaigns"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2 hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Campaign</span>
          </Link>
          <Link
            href="/app/watch"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 transition-all shadow-sm"
          >
            Earn Coins
          </Link>
        </div>
      </div>

      {/* Mandatory Email Verification Notice Banner (Required to launch campaigns) */}
      {!user?.email_verified && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  Email Verification Required to Launch Campaigns
                </span>
                <span className="text-[10px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                You can explore the dashboard anytime, but you cannot launch any campaign until your email is verified. Check your inbox ({user?.email}) for your 6-digit code or 1-click verification link.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/verify-email?email=${encodeURIComponent(user?.email || '')}`}
              className="px-4 py-2 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-1.5 hover:scale-[1.02]"
            >
              <span>Enter 6-Digit Code</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Admin Approval / Spam Email Rejection Status on Dashboard */}
      {user?.campaign_approval_status === 'rejected_spam' && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 flex items-start gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <strong className="font-black text-rose-700 dark:text-rose-300 block">
              Campaign Blocked: Spam Email Review
            </strong>
            <p className="text-slate-700 dark:text-slate-200 font-medium">
              {user.campaign_review_note ||
                'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.'}
            </p>
          </div>
        </div>
      )}

      {user?.email_verified && user?.campaign_trusted && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              Account Approved for Instant Campaign Publishing — No further admin approvals required.
            </span>
          </div>
          <Link href="/app/campaigns" className="font-black text-brand hover:underline shrink-0">
            Launch &rarr;
          </Link>
        </div>
      )}

      {/* Optional Website Verification Incentive Banner (+30 Points) */}
      {!user?.website_verified && (
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-brand/10 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  Verify Website Ownership: {user?.website_domain || 'your domain'}
                </span>
                <span className="text-[10px] font-black bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                  +30 Points
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                Voluntary publisher milestone: Verify via Meta Tag, TXT upload, or DNS to unlock +30 bonus credits and display your site in our Verified Publishers showcase.
              </p>
            </div>
          </div>
          <Link
            href="/app/profile"
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-all shrink-0 flex items-center gap-1.5 hover:scale-[1.02]"
          >
            <span>Verify &amp; Claim 30 Coins</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 4 Primary Stat Cards */}
      <StatCards />

      {/* Interactive Progress Charts */}
      <DashboardCharts />

      {/* Quick Launch CTA Banner */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-gradient-to-r from-white via-white to-indigo-50/50 dark:from-obsidian-card dark:via-obsidian-card dark:to-indigo-950/20 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-xl transition-colors">
        <div className="space-y-2 max-w-xl text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Instant Traffic Delivery</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Have a website, blog, or landing page you want to grow?
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            Launch a new website campaign in under 30 seconds. Choose between 1:1 Reciprocal (Zero Coins) or Credit-Paid queue for immediate on-demand volume.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/app/campaigns"
            className="px-6 py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2"
          >
            <span>Create Campaign Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
