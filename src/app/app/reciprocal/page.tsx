'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Repeat, 
  Coins, 
  Clock, 
  ShieldCheck, 
  Globe, 
  Youtube, 
  Instagram, 
  Layers, 
  Play, 
  Sparkles, 
  PlusCircle, 
  AlertCircle 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { PlatformType } from '@/types';

export default function ReciprocalLoopPage() {
  const { 
    currentUser, 
    campaigns, 
    startExchangeSession, 
    socialAccounts 
  } = useApp();

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>('website');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reciprocalCampaigns = campaigns.filter((c) => {
    if (c.mode !== 'reciprocal_1to1') return false;
    if (c.status !== 'active') return false;
    if (c.creator_id === currentUser?.id) return false; // Anti-self-view
    if (c.platform !== selectedPlatform) return false;
    return true;
  });

  const myReciprocalCampaigns = campaigns.filter(
    (c) => c.creator_id === currentUser?.id && c.mode === 'reciprocal_1to1' && c.platform === selectedPlatform
  );

  const handleStartReciprocal = (campaignId: string) => {
    setErrorMsg(null);
    const res = startExchangeSession(campaignId);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to start reciprocal session.');
    }
  };

  const platforms: Array<{ id: PlatformType; label: string; icon: React.ElementType }> = [
    { id: 'website', label: 'Websites (Site ↔ Site)', icon: Globe },
    { id: 'youtube', label: 'YouTube (YT ↔ YT)', icon: Youtube },
    { id: 'instagram', label: 'Instagram (IG ↔ IG)', icon: Instagram },
    { id: 'tiktok', label: 'TikTok (TT ↔ TT)', icon: Layers },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Repeat className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>1:1 Reciprocal Loop ("Views-for-Views")</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Zero coin cost, zero coin payout. Give 1 verified view = Receive 1 verified view from the community.
          </p>
        </div>

        <Link
          href="/app/campaigns"
          className="px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add My Listing to Loop</span>
        </Link>
      </div>

      {/* Strict Silo Platform Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        {platforms.map((p) => {
          const Icon = p.icon;
          const isActive = selectedPlatform === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPlatform(p.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-xs text-neutral-800 dark:text-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-mono text-xs">✕</button>
        </div>
      )}

      {/* My Active Reciprocal Listing Status Banner */}
      <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 dark:text-neutral-100">
            <Sparkles className="w-4 h-4 text-neutral-500" />
            <span>Your Active {selectedPlatform.toUpperCase()} Listings in Loop:</span>
          </div>
          <p className="text-xs text-neutral-500">
            {myReciprocalCampaigns.length > 0
              ? `${myReciprocalCampaigns.length} listing(s) active and receiving reciprocal deliveries automatically.`
              : `You have no active reciprocal listing in ${selectedPlatform}. Launch one to start receiving return views!`}
          </p>
        </div>
        <div className="font-mono text-xs font-bold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
          Ratio: 1 View Given = 1 View Returned
        </div>
      </div>

      {/* Reciprocal Loop Queue Grid */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
          Available {selectedPlatform.toUpperCase()} Reciprocal Exchange Queue
        </h3>

        {reciprocalCampaigns.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-2">
            <p className="font-bold text-sm text-neutral-900 dark:text-neutral-100">
              The {selectedPlatform} reciprocal queue is currently empty.
            </p>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Be the first to list your link or switch to another platform silo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reciprocalCampaigns.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      1:1 Reciprocal
                    </span>
                    <span className="flex items-center gap-1 text-neutral-500 font-mono text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      {item.required_duration_sec}s
                    </span>
                  </div>

                  <h4 className="font-extrabold text-sm text-neutral-900 dark:text-neutral-100 line-clamp-2">
                    {item.title}
                  </h4>

                  <div className="text-xs text-neutral-500 flex items-center justify-between border-t border-neutral-200/60 dark:border-neutral-800/60 pt-2">
                    <span>Creator: @{item.creator_username}</span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-neutral-500" />
                      Trust: {item.creator_trust_score}/100
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleStartReciprocal(item.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>View for {item.required_duration_sec}s & Claim Return</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
