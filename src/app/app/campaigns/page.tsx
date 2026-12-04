'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Campaign, CampaignMode } from '@/lib/types';
import { CampaignCard } from '@/components/dashboard/CampaignCard';
import { CampaignCardSkeleton } from '@/components/ui/ShimmerSkeleton';
import { InlineError } from '@/components/ui/InlineError';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { formatCoins } from '@/lib/utils';
import {
  Layers,
  Plus,
  Coins,
  Repeat,
  Globe,
  Clock,
  ArrowRight,
  ShieldCheck,
  X,
  Mail,
  AlertCircle,
  Ban,
  CheckCircle2,
} from 'lucide-react';

export default function MyCampaignsPage() {
  const { user, wallet, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form State (Locked strictly to Website)
  const [mode, setMode] = useState<CampaignMode>('credit_paid');
  const [title, setTitle] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [durationSec, setDurationSec] = useState<number>(30);
  const [targetQuantity, setTargetQuantity] = useState<number>(100);
  const [costPerAction, setCostPerAction] = useState<number>(15);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const totalCost = mode === 'credit_paid' ? costPerAction * targetQuantity : 0;
  const userBalance = wallet?.coin_balance || 0;

  const fetchUserCampaigns = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/campaigns?userOnly=true');
      if (res.ok) {
        const data = await res.json();
        setCampaigns(data.campaigns || []);
      }
    } catch (err) {
      console.warn('Failed to fetch user campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserCampaigns();
  }, []);

  // Update cost per action based on duration
  useEffect(() => {
    if (durationSec <= 15) setCostPerAction(10);
    else if (durationSec <= 30) setCostPerAction(15);
    else if (durationSec <= 45) setCostPerAction(20);
    else if (durationSec <= 60) setCostPerAction(25);
    else if (durationSec <= 120) setCostPerAction(40);
    else setCostPerAction(50);
  }, [durationSec]);

  // Handle optimistic pause/resume toggle
  const handleToggleStatus = async (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, status: c.status === 'active' ? 'paused' : 'active' }
          : c
      )
    );

    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'PATCH',
      });
      if (!res.ok) {
        fetchUserCampaigns();
        toastError('Failed to update status', 'Please check your connection and retry.');
      } else {
        success('Campaign Status Updated');
      }
    } catch {
      fetchUserCampaigns();
    }
  };

  const handleLaunchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user?.email_verified) {
      setFormError('Email Verification Required: Please verify your email before launching campaigns. Check your inbox for your 6-digit code or 1-click link.');
      return;
    }

    if (user?.campaign_approval_status === 'rejected_spam') {
      setFormError(
        user.campaign_review_note ||
          'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.'
      );
      return;
    }

    if (!title.trim() || !targetUrl.trim()) {
      setFormError('Title and Target Web URL are required');
      return;
    }

    let normalizedUrl = targetUrl.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      const parsed = new URL(normalizedUrl);
      if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname.includes('.')) {
        setFormError('Please enter a valid link belonging to your registered website');
        return;
      }
    } catch {
      setFormError('Please enter a valid website domain or link from your registered site');
      return;
    }

    if (mode === 'credit_paid' && userBalance < totalCost) {
      setFormError(
        `Insufficient coin balance. Required: ${formatCoins(totalCost)}, Available: ${formatCoins(userBalance)}. Earn more coins in Visit to Earn or switch to 1:1 Reciprocal mode.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: 'website',
          mode,
          action_type: 'view',
          title: title.trim(),
          target_url: normalizedUrl,
          required_duration_sec: durationSec,
          target_quantity: targetQuantity,
          cost_per_action: costPerAction,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to create campaign');
        setSubmitting(false);
        return;
      }

      if (data.requiresAdminReview) {
        success(
          'Submitted for One-Time Review!',
          'Your first campaign is under admin review. Once approved, this campaign goes live and all future campaigns launch instantly!'
        );
      } else {
        success('Website Campaign Launched!', 'Your site is now live in the active exchange pool.');
      }
      setModalOpen(false);
      setTitle('');
      setTargetUrl('');
      await refreshUser();
      await fetchUserCampaigns();
    } catch {
      setFormError('Network error while launching campaign');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Website Campaigns
            </h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Manage your live website traffic listings, pause/resume delivery, and monitor verified visit metrics.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Launch New Website Campaign</span>
        </button>
      </div>

      {/* Mandatory Email Verification Notice Banner */}
      {!user?.email_verified && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fadeIn">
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
                  Locked
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                You can browse your dashboard and the platform, but you cannot launch a campaign until you confirm your email. Enter your 6-digit code or click the 1-click link sent to {user?.email}.
              </p>
            </div>
          </div>
          <Link
            href={`/verify-email?email=${encodeURIComponent(user?.email || '')}`}
            className="px-4 py-2 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-1.5 hover:scale-[1.02] shrink-0"
          >
            <span>Verify Email Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Admin Campaign Approval / Spam Email Review Status Banners */}
      {user?.campaign_approval_status === 'rejected_spam' && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 sm:p-5 flex items-start gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Ban className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <span className="text-xs font-black text-rose-700 dark:text-rose-300 block">
              Campaign Launch Blocked — Spam Email Detected During Admin Review
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">
              {user.campaign_review_note ||
                'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.'}
            </p>
          </div>
        </div>
      )}

      {user?.email_verified && !user?.campaign_trusted && user?.campaign_approval_status !== 'rejected_spam' && (
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 sm:p-5 flex items-start gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-black text-slate-900 dark:text-white block">
              {user?.campaign_approval_status === 'pending'
                ? 'First Campaign Under One-Time Admin Review'
                : 'One-Time First Campaign Approval Applies'}
            </span>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
              {user?.campaign_approval_status === 'pending'
                ? 'An administrator is reviewing your registration email to keep our exchange spam-free. Once approved, your campaign activates automatically and future campaigns never wait for review.'
                : 'Your very first campaign goes through a quick one-time admin email review. After you are approved, all future campaigns launch instantly without approval!'}
            </p>
          </div>
        </div>
      )}

      {user?.campaign_trusted && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex items-center gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-bold text-emerald-800 dark:text-emerald-300">
            Publisher Account Approved — Your campaigns launch immediately without waiting for admin review.
          </span>
        </div>
      )}

      {/* Escrow & Queue Delivery Guarantee Banner */}
      <div className="rounded-2xl border border-emerald-300 dark:border-emerald-500/30 bg-gradient-to-r from-emerald-50/70 to-white dark:from-emerald-950/20 dark:to-obsidian-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              100% Escrow Delivery Guarantee
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              Zero Spend on Bounces or Incomplete Visits
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
              Credits remain safely locked in escrow and are only released when a verified human completes your entire required dwell duration with active-tab focus.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            Protected Escrow
          </span>
        </div>
      </div>

      {/* Campaigns Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-12 text-center space-y-4 shadow-sm dark:shadow-none">
          <div className="w-12 h-12 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mx-auto">
            <Globe className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">No Website Campaigns Launched Yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
            Get your blog, portfolio, or landing page in front of real verified humans right now.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white transition-all shadow-md shadow-brand/20"
          >
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              isOwner={true}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {/* ==================================================================== */}
      {/* LAUNCH CAMPAIGN MODAL (Website-Exclusive) */}
      {/* ==================================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand/15 text-brand flex items-center justify-center">
                  <Globe className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  Launch New Website Traffic Campaign
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLaunchCampaign} className="space-y-4 text-xs">
              {/* Mandatory Email Verification Alert inside modal */}
              {!user?.email_verified && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <strong className="block font-black">Email Verification Required to Launch</strong>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      You can prepare your campaign settings now, but your email address must be confirmed before it can be submitted and activated in the queue.
                    </p>
                    <Link
                      href={`/verify-email?email=${encodeURIComponent(user?.email || '')}`}
                      className="inline-flex items-center gap-1 font-bold text-brand hover:underline pt-0.5"
                    >
                      Enter 6-digit code or verify &rarr;
                    </Link>
                  </div>
                </div>
              )}

              {/* Channel Indicator Badge */}
              <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span className="font-bold text-sky-900 dark:text-sky-200">
                    Channel: Website & Blog Traffic Exchange
                  </span>
                </div>
                <span className="text-[10px] font-bold text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/20 px-2 py-0.5 rounded-full">
                  Anti-Bounce Protected
                </span>
              </div>

              {/* Operating Mode Selector */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 dark:text-slate-300">Exchange Economy Mode</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label
                    className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      mode === 'credit_paid'
                        ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="campaign_mode"
                      checked={mode === 'credit_paid'}
                      onChange={() => setMode('credit_paid')}
                      className="mt-0.5 accent-amber-500"
                    />
                    <div>
                      <span className="font-bold block text-slate-900 dark:text-white">Credit-Paid Mode</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 font-medium">
                        Guaranteed volume paid from coin wallet ({costPerAction} coins/view)
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                      mode === 'reciprocal_1to1'
                        ? 'border-indigo-500 bg-indigo-500/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="campaign_mode"
                      checked={mode === 'reciprocal_1to1'}
                      onChange={() => setMode('reciprocal_1to1')}
                      className="mt-0.5 accent-indigo-500"
                    />
                    <div>
                      <span className="font-bold block text-slate-900 dark:text-white">1:1 Reciprocal Loop</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 font-medium">
                        Zero coin cost. Delivered as you view other webmasters&apos; sites.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 dark:text-slate-300">Website Title / Description</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={user?.website_domain ? `e.g. ${user.website_domain} Latest Article` : "e.g. Web Performance & Architecture"}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-brand"
                />
              </div>

              {/* Target URL */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Target Destination URL</label>
                  {user?.website_domain && (
                    <span className="text-[11px] font-mono font-bold text-brand bg-brand/10 px-2 py-0.5 rounded-md">
                      Registered: {user.website_domain}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="Enter link from your registered website"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-mono focus:outline-none focus:border-brand"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Accepts bare domain, www, or full URL formats strictly matching your registered domain.
                </p>
              </div>

              {/* Duration & Quantity Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Mandatory Dwell Stay Duration</label>
                  <select
                    value={durationSec}
                    onChange={(e) => setDurationSec(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-medium focus:outline-none focus:border-brand"
                  >
                    <option value={15}>15 Seconds (Rapid Visit)</option>
                    <option value={30}>30 Seconds (Standard / Recommended)</option>
                    <option value={45}>45 Seconds (High Retention)</option>
                    <option value={60}>60 Seconds (1 Minute)</option>
                    <option value={120}>120 Seconds (2 Minutes)</option>
                    <option value={180}>180 Seconds (3 Minutes - Deep Read)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Target Verified Views Quantity</label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    step={10}
                    value={targetQuantity}
                    onChange={(e) => setTargetQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand tabular-nums font-mono font-bold"
                  />
                </div>
              </div>

              {/* Escrow summary */}
              {mode === 'credit_paid' && (
                <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-slate-700 dark:text-slate-400 font-semibold block">Total Escrow Required:</span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {targetQuantity} views × {costPerAction} coins
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="tabular-nums font-extrabold text-base text-amber-600 dark:text-amber-400">
                      {formatCoins(totalCost)} Coins
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                      Wallet: {formatCoins(userBalance)}
                    </span>
                  </div>
                </div>
              )}

              <InlineError message={formError} />

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submitting ? 'Launching...' : 'Deploy Website Campaign'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
