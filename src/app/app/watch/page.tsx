'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  PlayCircle, 
  Coins, 
  Clock, 
  ShieldCheck, 
  Globe, 
  Youtube, 
  Instagram, 
  Layers, 
  Filter, 
  AlertCircle, 
  Sparkles,
  Heart,
  UserPlus,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { PlatformType } from '@/types';
import { formatCoins, formatSeconds } from '@/lib/utils';

export default function WatchToEarnPage() {
  const { 
    currentUser, 
    campaigns, 
    startExchangeSession, 
    socialAccounts 
  } = useApp();

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'all'>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const creditCampaigns = campaigns.filter((c) => {
    if (c.mode !== 'credit_paid') return false;
    if (c.status !== 'active') return false;
    if (c.creator_id === currentUser?.id) return false; // Anti-self-view
    if (selectedPlatform !== 'all' && c.platform !== selectedPlatform) return false;
    return true;
  });

  const handleStartSession = (campaignId: string) => {
    setErrorMsg(null);
    const res = startExchangeSession(campaignId);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to start viewing session.');
    }
  };

  const platforms: Array<{ id: PlatformType | 'all'; label: string; icon: React.ElementType }> = [
    { id: 'all', label: 'All Silos', icon: Filter },
    { id: 'website', label: 'Websites', icon: Globe },
    { id: 'youtube', label: 'YouTube', icon: Youtube },
    { id: 'instagram', label: 'Instagram', icon: Instagram },
    { id: 'tiktok', label: 'TikTok', icon: Layers },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <PlayCircle className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>Watch to Earn</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Browse credit-paying campaigns. Dwell for the required seconds to unlock engagement and earn coins directly to your wallet.
          </p>
        </div>

        {/* Platform Silo Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
          {platforms.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPlatform === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPlatform(p.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-xs text-neutral-800 dark:text-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-neutral-600 dark:text-neutral-400" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-mono text-xs">✕</button>
        </div>
      )}

      {/* Campaign Feed Grid */}
      {creditCampaigns.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-neutral-400" />
          </div>
          <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100">
            No active campaigns in this silo right now
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            You can launch your own campaign, switch platform silos, or check out the 1:1 Reciprocal loop.
          </p>
          <div className="pt-2">
            <Link
              href="/app/reciprocal"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 text-xs font-bold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
            >
              Go to 1:1 Reciprocal Queue
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {creditCampaigns.map((item) => {
            const isSocial = item.platform !== 'website';
            const connectedSocial = isSocial ? socialAccounts.find((s) => s.platform === item.platform) : null;

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Platform & Payout Pill */}
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono uppercase font-bold bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                      {item.platform === 'website' && <Globe className="w-3.5 h-3.5" />}
                      {item.platform === 'youtube' && <Youtube className="w-3.5 h-3.5" />}
                      {item.platform === 'instagram' && <Instagram className="w-3.5 h-3.5" />}
                      {item.platform === 'tiktok' && <Layers className="w-3.5 h-3.5" />}
                      <span>{item.platform}</span>
                    </span>

                    <span className="flex items-center gap-1 font-mono font-black text-sm text-neutral-900 dark:text-neutral-100 bg-neutral-200/80 dark:bg-neutral-800/80 px-2 py-0.5 rounded-lg">
                      <Coins className="w-3.5 h-3.5" />
                      +{item.cost_per_action} Credits
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-extrabold text-sm text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-snug">
                    {item.title}
                  </h3>

                  {/* Action Specs & Creator */}
                  <div className="space-y-1.5 text-xs text-neutral-500">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <strong>{item.required_duration_sec}s</strong> Dwell
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        {item.action_type === 'watch_like' && <Heart className="w-3.5 h-3.5" />}
                        {item.action_type === 'watch_subscribe' && <UserPlus className="w-3.5 h-3.5" />}
                        {item.action_type === 'view' && <Eye className="w-3.5 h-3.5" />}
                        <span className="capitalize">{item.action_type.replace('_', ' + ')}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
                      <span>Creator @{item.creator_username}</span>
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-neutral-500" />
                        Trust: {item.creator_trust_score}/100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Trigger */}
                <div className="pt-2">
                  {isSocial && !connectedSocial ? (
                    <div className="space-y-2">
                      <div className="text-[11px] text-neutral-500 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Requires connected {item.platform} account</span>
                      </div>
                      <Link
                        href="/app/platforms"
                        className="w-full py-2 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-center font-bold text-xs text-neutral-900 dark:text-neutral-100 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors block"
                      >
                        Connect {item.platform.toUpperCase()}
                      </Link>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleStartSession(item.id)}
                      className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 shadow-xs"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>Start & Earn {item.cost_per_action} Credits</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

