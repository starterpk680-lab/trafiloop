'use client';

import React from 'react';
import Link from 'next/link';
import { Campaign } from '@/lib/types';
import { PLATFORM_INFO } from '@/lib/constants';
import {
  Globe,
  Youtube,
  Instagram,
  Video,
  Clock,
  Coins,
  Repeat,
  AlertTriangle,
  Play,
  Pause,
  ExternalLink,
  ShieldCheck,
  RotateCw,
  Ban,
  CheckCircle2,
} from 'lucide-react';

interface CampaignCardProps {
  campaign: Campaign;
  isOwner?: boolean;
  isStarting?: boolean;
  onToggleStatus?: (campaignId: string) => void;
  onReportClick?: (campaign: Campaign) => void;
  onStartSession?: (campaign: Campaign) => void;
}

export function CampaignCard({
  campaign,
  isOwner = false,
  isStarting = false,
  onToggleStatus,
  onReportClick,
  onStartSession,
}: CampaignCardProps) {
  const platform = PLATFORM_INFO[campaign.platform] || PLATFORM_INFO.website;

  const getPlatformIcon = () => {
    switch (campaign.platform) {
      case 'youtube':
        return <Youtube className="w-3.5 h-3.5 text-rose-500" />;
      case 'instagram':
        return <Instagram className="w-3.5 h-3.5 text-pink-500" />;
      case 'tiktok':
        return <Video className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
    }
  };

  const getActionLabel = () => {
    switch (campaign.action_type) {
      case 'watch_like':
        return 'Watch + Like';
      case 'watch_subscribe':
        return 'Watch + Subscribe';
      default:
        return 'Verified View';
    }
  };

  const percentComplete = Math.min(
    100,
    Math.round((campaign.completed_quantity / campaign.target_quantity) * 100)
  );

  return (
    <div
      role={!isOwner && !campaign.viewer_completed ? 'button' : undefined}
      tabIndex={!isOwner && !campaign.viewer_completed ? 0 : undefined}
      onClick={() => {
        if (!isOwner && !campaign.viewer_completed && onStartSession && !isStarting) {
          onStartSession(campaign);
        }
      }}
      onKeyDown={(e) => {
        if (!isOwner && !campaign.viewer_completed && (e.key === 'Enter' || e.key === ' ') && onStartSession && !isStarting) {
          e.preventDefault();
          onStartSession(campaign);
        }
      }}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-4 sm:p-5 transition-all hover:border-brand/60 dark:hover:border-brand/60 shadow-sm dark:shadow-none flex flex-col justify-between touch-manipulation select-none ${
        !isOwner && !campaign.viewer_completed ? 'cursor-pointer active:scale-[0.99]' : ''
      }`}
    >
      <div>
        {/* Top Badges Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Channel Badge */}
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border"
              style={{
                backgroundColor: platform.badgeBg,
                color: platform.badgeColor,
                borderColor: platform.badgeBorder,
              }}
            >
              {getPlatformIcon()}
              <span>{platform.name}</span>
            </span>

            {/* Official Platform Sponsored Badge */}
            {campaign.is_platform_sponsored && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/25">
                <ShieldCheck className="w-3 h-3 text-sky-500" />
                <span>Verified Starter</span>
              </span>
            )}

            {/* Mode Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                campaign.mode === 'credit_paid'
                  ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25'
                  : 'bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border border-indigo-500/25'
              }`}
            >
              {campaign.mode === 'credit_paid' ? (
                <>
                  <Coins className="w-3 h-3 text-amber-500" />
                  <span>Paid Queue</span>
                </>
              ) : (
                <>
                  <Repeat className="w-3 h-3 text-indigo-500" />
                  <span>1:1 Loop</span>
                </>
              )}
            </span>

            {/* Viewer Completed Badge */}
            {!isOwner && campaign.viewer_completed && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" />
                <span>Completed</span>
              </span>
            )}

            {/* Action Type */}
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
              {getActionLabel()}
            </span>

            {/* Review / Approval Status Badge for Owner */}
            {isOwner && campaign.status === 'pending_review' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Clock className="w-3 h-3" />
                <span>Under Admin Review</span>
              </span>
            )}
            {isOwner && campaign.status === 'rejected' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30">
                <Ban className="w-3 h-3" />
                <span>Rejected — Spam Email</span>
              </span>
            )}
            {isOwner && campaign.status === 'active' && campaign.reviewed_at && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" />
                <span>Approved</span>
              </span>
            )}
          </div>

          {/* Report Button */}
          {!isOwner && onReportClick && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReportClick(campaign);
              }}
              title="Report scam, auto-redirect or prohibited URL"
              className="text-slate-400 hover:text-semantic-crimson transition-colors p-2 -mr-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 touch-manipulation"
            >
              <AlertTriangle className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Title & URL preview */}
        <div className="mb-4">
          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-brand transition-colors">
            {campaign.title}
          </h4>
          {!isOwner && (
            <span className="text-[10px] text-brand font-bold sm:hidden block mt-0.5">
              Tap card to enter viewer stage &rarr;
            </span>
          )}
          <a
            href={campaign.target_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 mt-1 inline-flex items-center gap-1 truncate max-w-full font-mono py-1 touch-manipulation"
          >
            <span className="truncate">{campaign.target_url}</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
          </a>
        </div>
      </div>

      {/* Footer Metrics & Action Button */}
      <div className="pt-3 border-t border-slate-100 dark:border-white/5 space-y-3">
        {/* Dwell time and progress */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span className="tabular-nums">{campaign.required_duration_sec}s Stay</span>
          </div>

          <div className="text-right">
            {campaign.mode === 'credit_paid' ? (
              <span className="tabular-nums font-extrabold text-emerald-700 dark:text-emerald-400 text-xs bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                +{campaign.cost_per_action} Credits
              </span>
            ) : (
              <span className="text-indigo-700 dark:text-indigo-300 font-bold text-[11px] bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                +1 1:1 Delivery Credit
              </span>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <span>Delivered Views</span>
            <span className="tabular-nums font-bold text-slate-700 dark:text-slate-300">
              {campaign.completed_quantity} / {campaign.target_quantity} ({percentComplete}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-obsidian-canvas overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                campaign.mode === 'credit_paid' ? 'bg-brand' : 'bg-indigo-500'
              }`}
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>

        {/* Escrow Transparency Indicator for Owner */}
        {isOwner && campaign.mode === 'credit_paid' && (
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-0.5">
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>Escrow Balance:</span>
            </span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {campaign.escrow_remaining} Coins Reserved
            </span>
          </div>
        )}

        {/* Owner Review Note Banner */}
        {isOwner && (campaign.status === 'pending_review' || campaign.status === 'rejected') && campaign.review_note && (
          <div
            className={`p-2.5 rounded-xl text-[11px] font-medium border ${
              campaign.status === 'rejected'
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                : 'bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300'
            }`}
          >
            {campaign.review_note}
          </div>
        )}

        {/* Bottom CTA Button */}
        {isOwner ? (
          campaign.status === 'pending_review' || campaign.status === 'rejected' ? (
            <div className="pt-1">
              <div
                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                  campaign.status === 'rejected'
                    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20'
                    : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20'
                }`}
              >
                {campaign.status === 'rejected' ? (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    <span>Blocked — Spam Email</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" />
                    <span>Awaiting 1-Time Approval</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStatus?.(campaign.id);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all touch-manipulation active:scale-[0.98] ${
                  campaign.status === 'active'
                    ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 border border-amber-500/30'
                    : 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30'
                }`}
              >
                {campaign.status === 'active' ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Delivery</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume Delivery</span>
                  </>
                )}
              </button>
            </div>
          )
        ) : campaign.viewer_completed ? (
          <div className="w-full py-2.5 rounded-xl text-xs font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Watched &amp; Completed</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onStartSession && !isStarting) {
                onStartSession(campaign);
              }
            }}
            disabled={isStarting}
            className={`w-full py-3 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white flex items-center justify-center gap-2 shadow-md shadow-brand/20 transition-all touch-manipulation active:scale-[0.98] ${
              isStarting ? 'opacity-70 cursor-wait' : ''
            }`}
          >
            {isStarting ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Checking Cooldown...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Enter Viewer Stage</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
