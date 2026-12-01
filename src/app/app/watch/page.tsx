'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Campaign } from '@/lib/types';
import { CampaignCard } from '@/components/dashboard/CampaignCard';
import { CampaignCardSkeleton } from '@/components/ui/ShimmerSkeleton';
import { ReportModal } from '@/components/viewer/ReportModal';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import {
  Globe,
  Coins,
  Clock,
  Filter,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCw,
  Mail,
  AlertCircle,
} from 'lucide-react';

export default function WatchToEarnPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { warning } = useToast();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingCampaignId, setStartingCampaignId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [durationFilter, setDurationFilter] = useState<'all' | '15' | '30' | '60' | '120'>('all');
  const [sortBy, setSortBy] = useState<'highest_payout' | 'lowest_duration' | 'highest_duration' | 'newest'>('highest_payout');
  const [reportingCampaign, setReportingCampaign] = useState<Campaign | null>(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/campaigns?mode=credit_paid&platform=website&sortBy=${sortBy}`);
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
      }
    } catch (err) {
      console.warn('Failed to fetch campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('trafiloop_seen_campaigns_at', new Date().toISOString());
        window.dispatchEvent(new Event('trafiloop:campaigns-seen'));
      } catch {
        // silent
      }
    }
  }, [sortBy]);

  const handleStartSession = async (campaign: Campaign) => {
    setActionError(null);
    try {
      setStartingCampaignId(campaign.id);
      const res = await fetch('/api/exchange/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: campaign.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Cannot start this campaign at this time.';
        setActionError(msg);
        warning('Exchange Restricted', msg);
        return;
      }

      if (typeof window !== 'undefined' && data.session && data.campaign) {
        try {
          sessionStorage.setItem(
            `trafiloop_session_${campaign.id}`,
            JSON.stringify({ campaign: data.campaign, session: data.session, ts: Date.now() })
          );
        } catch {
          // ignore storage quota errors
        }
      }

      router.push(`/app/viewer?campaignId=${campaign.id}`);
    } catch {
      const msg = 'Failed to initialize exchange session. Please check your connection and retry.';
      setActionError(msg);
      warning('Connection Error', msg);
    } finally {
      setStartingCampaignId(null);
    }
  };

  const filteredCampaigns = campaigns.filter((c) => {
    if (durationFilter === 'all') return true;
    if (durationFilter === '15') return c.required_duration_sec <= 15;
    if (durationFilter === '30') return c.required_duration_sec > 15 && c.required_duration_sec <= 30;
    if (durationFilter === '60') return c.required_duration_sec > 30 && c.required_duration_sec <= 60;
    if (durationFilter === '120') return c.required_duration_sec > 60;
    return true;
  });

  const durationFilters = [
    { id: 'all', label: 'All Dwell Times', icon: Filter },
    { id: '15', label: '15s Rapid', icon: Clock },
    { id: '30', label: '30s Standard', icon: Clock },
    { id: '60', label: '60s High Retention', icon: Clock },
    { id: '120', label: '120s+ Deep Read', icon: Clock },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-500" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Visit to Earn (Credit-Paid Website Queue)
            </h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Browse dwell-time verified websites funded with creator coins. Earn verified coin payouts directly to your wallet upon completing stay requirements.
          </p>
        </div>

        {/* Actions & Filters Row */}
        <div className="flex flex-wrap items-center gap-2 self-start">
          {/* Priority Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-obsidian-card px-2.5 py-1.5 rounded-2xl border border-slate-200 dark:border-obsidian-border text-xs shadow-sm">
            <span className="text-slate-500 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="highest_payout" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Highest Payout (Priority)</option>
              <option value="lowest_duration" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Shortest Stay (15s first)</option>
              <option value="highest_duration" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Deep Read (Longest)</option>
              <option value="newest" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Newest First</option>
            </select>
          </div>

          {/* Dwell Duration Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-obsidian-card p-1 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm dark:shadow-none">
            {durationFilters.map((df) => {
              const Icon = df.icon;
              const active = durationFilter === df.id;
              return (
                <button
                  key={df.id}
                  onClick={() => setDurationFilter(df.id as 'all' | '15' | '30' | '60' | '120')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{df.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Email Verification Alert Banner for Mobile & Desktop */}
      {user && !user.email_verified && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Mail className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="font-black text-slate-900 dark:text-white block">
                Verify Your Email to Start Viewing &amp; Earning
              </strong>
              <span className="text-slate-600 dark:text-slate-300">
                Confirm your 6-digit code to unlock the exchange queue and receive +100 Free Credits.
              </span>
            </div>
          </div>
          <Link
            href={`/verify-email?email=${encodeURIComponent(user.email || '')}`}
            className="px-4 py-2 rounded-xl text-xs font-black bg-brand text-white text-center shrink-0 touch-manipulation"
          >
            Verify Email &rarr;
          </Link>
        </div>
      )}

      {/* Inline Session Error Alert (Clearly visible on mobile) */}
      {actionError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-center gap-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Featured Test Seed Banner: Oklahoma Blog */}
      <div className="rounded-2xl border border-sky-300 dark:border-sky-500/30 bg-gradient-to-r from-sky-50 to-white dark:from-sky-950/20 dark:to-obsidian-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
              Live Seed Test Campaign
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              Oklaa Blog - Tech, Web & Architecture Insights
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
              https://oklaablog.blogspot.com/ • 30s dwell time • +15 Credits reward
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            const okl = campaigns.find((c) => c.target_url.includes('oklaablog')) || campaigns[0];
            if (okl) handleStartSession(okl);
          }}
          disabled={Boolean(startingCampaignId)}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover disabled:opacity-75 text-white shadow-md shadow-brand/20 transition-all flex items-center justify-center gap-2 shrink-0"
        >
          {startingCampaignId ? (
            <>
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
              <span>Verifying Session...</span>
            </>
          ) : (
            <>
              <span>Launch Seed Test Session</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Campaign Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-12 text-center space-y-3 shadow-sm dark:shadow-none">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 flex items-center justify-center mx-auto">
            <Coins className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">No Active Campaigns in this Duration Range</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
            Be the first webmaster to launch a credit-paying campaign with this stay duration!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              isStarting={startingCampaignId === campaign.id}
              onReportClick={(c) => setReportingCampaign(c)}
              onStartSession={(c) => handleStartSession(c)}
            />
          ))}
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        campaign={reportingCampaign}
        isOpen={!!reportingCampaign}
        onClose={() => setReportingCampaign(null)}
        onReportSubmitted={fetchCampaigns}
      />
    </div>
  );
}
