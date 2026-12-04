'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Campaign, ReciprocalReturnVisit } from '@/lib/types';
import { CampaignCard } from '@/components/dashboard/CampaignCard';
import { CampaignCardSkeleton } from '@/components/ui/ShimmerSkeleton';
import { ReportModal } from '@/components/viewer/ReportModal';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import {
  Repeat,
  Globe,
  Clock,
  Filter,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Mail,
  AlertCircle,
} from 'lucide-react';

export default function ViewsForViewsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { warning } = useToast();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pendingReturns, setPendingReturns] = useState<ReciprocalReturnVisit[]>([]);
  const [startingReturnId, setStartingReturnId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingCampaignId, setStartingCampaignId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [durationFilter, setDurationFilter] = useState<'all' | '15' | '30' | '60' | '120'>('all');
  const [reportingCampaign, setReportingCampaign] = useState<Campaign | null>(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const [res, retRes] = await Promise.all([
        fetch('/api/campaigns?mode=reciprocal_1to1&platform=website'),
        fetch('/api/exchange/reciprocal-return'),
      ]);
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
      }
      if (retRes.ok) {
        const retData = await retRes.json();
        setPendingReturns(retData.pendingReturns || []);
      }
    } catch (err) {
      console.warn('Failed to fetch reciprocal campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartReturnVisit = async (ret: ReciprocalReturnVisit) => {
    setActionError(null);
    try {
      setStartingReturnId(ret.id);
      const res = await fetch('/api/exchange/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnId: ret.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Cannot start this 1:1 return visit right now.';
        setActionError(msg);
        warning('Exchange Restricted', msg);
        return;
      }

      if (typeof window !== 'undefined' && data.session && data.campaign) {
        try {
          sessionStorage.setItem(
            `trafiloop_return_${ret.id}`,
            JSON.stringify({ campaign: data.campaign, session: data.session, ts: Date.now() })
          );
        } catch {
          // ignore
        }
      }

      router.push(`/app/viewer?returnId=${ret.id}`);
    } catch {
      const msg = 'Failed to initialize 1:1 return visit. Please retry.';
      setActionError(msg);
      warning('Connection Error', msg);
    } finally {
      setStartingReturnId(null);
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
  }, []);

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
          // ignore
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
            <Repeat className="w-5 h-5 text-indigo-500" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Views-for-Views (1:1 Reciprocal Website Loop)
            </h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Zero coin cost. For every website you view for its required dwell time, you earn a 1:1 delivery credit for another creator to view your website.
          </p>
        </div>

        {/* Dwell Duration Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-obsidian-card p-1 rounded-2xl border border-slate-200 dark:border-obsidian-border self-start shadow-sm dark:shadow-none">
          {durationFilters.map((df) => {
            const Icon = df.icon;
            const active = durationFilter === df.id;
            return (
              <button
                key={df.id}
                onClick={() => setDurationFilter(df.id as 'all' | '15' | '30' | '60' | '120')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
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

      {/* Email Verification Alert Banner */}
      {user && !user.email_verified && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Mail className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="font-black text-slate-900 dark:text-white block">
                Verify Your Email to Join 1:1 Site Exchange
              </strong>
              <span className="text-slate-600 dark:text-slate-300">
                Confirm your email with your 6-digit code to unlock 1:1 exchange views.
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

      {/* Inline Session Error Alert */}
      {actionError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-center gap-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Reciprocal Loop Explainer Banner */}
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-r from-indigo-50/60 to-white dark:from-indigo-950/20 dark:to-obsidian-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              1:1 Community Reciprocity
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              Strict 1:1 Website View Exchange Matching
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              No deposit or coin balance required. Delivered automatically as you complete verified website visits.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20">
            Zero Coin Cost
          </span>
        </div>
      </div>

      {/* Pending 1:1 Return Visits Submitted By Community Watchers */}
      {pendingReturns.length > 0 && (
        <div
          className={`rounded-3xl border p-5 space-y-4 shadow-sm ${
            pendingReturns.length >= 3
              ? 'border-amber-400/60 bg-amber-500/10'
              : 'border-indigo-300 dark:border-indigo-500/30 bg-white dark:bg-obsidian-card'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Repeat className="w-4 h-4 text-brand" />
                <span>Submitted 1:1 Return Websites Waiting For Your View ({pendingReturns.length})</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {pendingReturns.length >= 3
                  ? 'Your 1:1 campaign delivery is currently paused because 3+ creators watched your campaign and are waiting for your return view. Watch their submitted websites below to resume your campaign automatically.'
                  : 'Creators watched your 1:1 campaign and submitted their registered site URLs below. Visit them to keep your 1:1 loop running smoothly (3 unviewed waits pause delivery).'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingReturns.map((ret) => {
              const busy = startingReturnId === ret.id;
              return (
                <div
                  key={ret.id}
                  className="p-4 rounded-2xl bg-white dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-brand">@{ret.watcher_username}</span>
                      <span className="text-slate-500 font-mono">{ret.required_duration_sec}s stay</span>
                    </div>
                    <p className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate">
                      {ret.submitted_url}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      For campaign: {ret.campaign_title}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStartReturnVisit(ret)}
                    className="w-full py-2 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover disabled:opacity-60 text-white transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>{busy ? 'Opening Viewer...' : 'Watch Submitted Site'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
            <Repeat className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">No 1:1 Reciprocal Campaigns in this Range</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
            Launch a 1:1 website campaign to start receiving free reciprocal views from other webmasters!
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
