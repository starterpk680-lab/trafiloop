'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Megaphone, 
  Plus, 
  Coins, 
  Clock, 
  Play, 
  Pause, 
  CheckCircle2, 
  AlertCircle, 
  Globe, 
  Youtube, 
  Instagram, 
  Layers, 
  X, 
  Sparkles,
  ExternalLink 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { PlatformType, CampaignMode, ActionType } from '@/types';
import { formatCoins } from '@/lib/utils';

export default function MyCampaignsPage() {
  const { 
    currentUser, 
    wallet, 
    campaigns, 
    createCampaign, 
    toggleCampaignStatus, 
    socialAccounts 
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [platform, setPlatform] = useState<PlatformType>('website');
  const [mode, setMode] = useState<CampaignMode>('credit_paid');
  const [actionType, setActionType] = useState<ActionType>('view');
  const [title, setTitle] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [requiredDurationSec, setRequiredDurationSec] = useState<15 | 30 | 45 | 60 | 120 | 180>(30);
  const [targetQuantity, setTargetQuantity] = useState<number>(50);
  const [costPerAction, setCostPerAction] = useState<number>(15);
  const [formError, setFormError] = useState<string | null>(null);

  if (!currentUser) return null;

  const myCampaigns = campaigns.filter((c) => c.creator_id === currentUser.id);

  // Escrow total calculation
  const totalCost = mode === 'credit_paid' ? targetQuantity * costPerAction : 0;
  const hasEnoughCoins = (wallet?.coin_balance || 0) >= totalCost;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter a descriptive campaign title.');
      return;
    }

    if (!targetUrl.trim() || !targetUrl.startsWith('http')) {
      setFormError('Please enter a valid target URL starting with http:// or https://');
      return;
    }

    if (platform !== 'website') {
      const isConnected = socialAccounts.some(
        (s) => s.user_id === currentUser.id && s.platform === platform && s.is_connected
      );
      if (!isConnected) {
        setFormError(`You must connect your verified ${platform.toUpperCase()} account before creating this campaign.`);
        return;
      }
    }

    const res = createCampaign({
      platform,
      mode,
      actionType,
      title: title.trim(),
      targetUrl: targetUrl.trim(),
      requiredDurationSec,
      targetQuantity: Number(targetQuantity),
      costPerAction: mode === 'credit_paid' ? Number(costPerAction) : 0,
    });

    if (res.success) {
      setIsModalOpen(false);
      setTitle('');
      setTargetUrl('');
    } else {
      setFormError(res.error || 'Failed to create campaign.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Megaphone className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>My Campaigns</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your active delivery queues, inspect live completion progress, and launch credit-paid or 1:1 reciprocal listings.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Launch New Campaign</span>
        </button>
      </div>

      {/* Campaigns List */}
      {myCampaigns.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/40 dark:bg-neutral-900/40 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-neutral-400" />
          </div>
          <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100">
            You haven't launched any campaigns yet
          </h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Get verified visitors to your blog, watch-time on YouTube, or engagement on Instagram and TikTok.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-2 px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
          >
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myCampaigns.map((item) => {
            const percent = Math.min(100, Math.round((item.completed_quantity / item.target_quantity) * 100));

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono uppercase font-bold bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                      {item.platform === 'website' && <Globe className="w-3.5 h-3.5" />}
                      {item.platform === 'youtube' && <Youtube className="w-3.5 h-3.5" />}
                      {item.platform === 'instagram' && <Instagram className="w-3.5 h-3.5" />}
                      {item.platform === 'tiktok' && <Layers className="w-3.5 h-3.5" />}
                      <span>{item.platform}</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-200/80 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400">
                      {item.mode === 'reciprocal_1to1' ? '1:1 Reciprocal' : 'Credit Campaign'}
                    </span>
                  </div>

                  <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-full ${
                    item.status === 'active'
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : item.status === 'paused'
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                      : 'bg-neutral-300 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100'
                  }`}>
                    {item.status.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-neutral-900 dark:text-neutral-100 line-clamp-1">
                    {item.title}
                  </h4>
                  <a
                    href={item.target_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1 font-mono truncate"
                  >
                    <span>{item.target_url}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-neutral-500 font-mono">
                    <span>Delivered: {item.completed_quantity} / {item.target_quantity}</span>
                    <span className="font-bold text-neutral-900 dark:text-neutral-100">{percent}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neutral-900 dark:bg-neutral-100 transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Dwell specs & Controls */}
                <div className="pt-2 border-t border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-neutral-500 font-mono text-[11px]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.required_duration_sec}s
                    </span>
                    {item.mode === 'credit_paid' && (
                      <span className="flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {item.cost_per_action} c/ea
                      </span>
                    )}
                  </div>

                  {item.status !== 'completed' && item.status !== 'flagged_under_review' && (
                    <button
                      onClick={() => toggleCampaignStatus(item.id)}
                      className="px-3 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 font-bold text-xs text-neutral-800 dark:text-neutral-200 transition-colors flex items-center gap-1.5"
                    >
                      {item.status === 'active' ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Resume</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Launch Campaign Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg my-8 rounded-2xl border border-neutral-700 bg-neutral-900 p-6 text-neutral-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-base">
                <Megaphone className="w-5 h-5 text-neutral-300" />
                <span>Launch New Campaign</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              {/* Platform Silo */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Target Platform Channel
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['website', 'youtube', 'instagram', 'tiktok'] as PlatformType[]).map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPlatform(p)}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold capitalize transition-all ${
                        platform === p
                          ? 'border-neutral-100 bg-neutral-100 text-neutral-900 shadow-sm'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-neutral-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Exchange Economy Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('credit_paid')}
                    className={`p-3 rounded-xl border text-left text-xs space-y-1 transition-all ${
                      mode === 'credit_paid'
                        ? 'border-neutral-100 bg-neutral-800/80 text-neutral-100'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold text-neutral-100">Credit Campaign</div>
                    <div className="text-[11px] text-neutral-400">Paid from wallet with escrow guarantee.</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('reciprocal_1to1')}
                    className={`p-3 rounded-xl border text-left text-xs space-y-1 transition-all ${
                      mode === 'reciprocal_1to1'
                        ? 'border-neutral-100 bg-neutral-800/80 text-neutral-100'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold text-neutral-100">1:1 Reciprocal Loop</div>
                    <div className="text-[11px] text-neutral-400">Zero coin cost. 1 view given = 1 view returned.</div>
                  </button>
                </div>
              </div>

              {/* Title & Target URL */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-300">
                    Campaign Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Developer Documentation Walkthrough"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-300">
                    Target Destination URL
                  </label>
                  <input
                    type="url"
                    required
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com/your-page"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400 font-mono"
                  />
                </div>
              </div>

              {/* Action Type & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-300">
                    Action Step
                  </label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value as ActionType)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs"
                  >
                    <option value="view">Dwell View Only</option>
                    {platform !== 'website' && (
                      <>
                        <option value="watch_like">Watch + Like</option>
                        <option value="watch_subscribe">Watch + Follow / Subscribe</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-300">
                    Mandatory Stay Dwell
                  </label>
                  <select
                    value={requiredDurationSec}
                    onChange={(e) => setRequiredDurationSec(Number(e.target.value) as 15 | 30 | 45 | 60 | 120 | 180)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs font-mono"
                  >
                    <option value={15}>15 Seconds</option>
                    <option value={30}>30 Seconds</option>
                    <option value={45}>45 Seconds</option>
                    <option value={60}>60 Seconds</option>
                    <option value={120}>120 Seconds (2 min)</option>
                    <option value={180}>180 Seconds (3 min)</option>
                  </select>
                </div>
              </div>

              {/* Quantity & Pricing (For Credit Campaign) */}
              {mode === 'credit_paid' && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl border border-neutral-800 bg-neutral-950">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-300">
                      Target Quantity
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={10000}
                      value={targetQuantity}
                      onChange={(e) => setTargetQuantity(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-100 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-300">
                      Credits Per Action
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={costPerAction}
                      onChange={(e) => setCostPerAction(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-900 text-neutral-100 text-xs font-mono"
                    />
                  </div>

                  <div className="col-span-2 pt-2 border-t border-neutral-800 flex items-center justify-between text-xs">
                    <span className="text-neutral-400">Total Escrow Required:</span>
                    <span className={`font-mono font-bold ${hasEnoughCoins ? 'text-neutral-100' : 'text-neutral-400'}`}>
                      {formatCoins(totalCost)} Credits (Wallet: {formatCoins(wallet?.coin_balance || 0)})
                    </span>
                  </div>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-950 text-xs text-neutral-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-neutral-300 hover:text-neutral-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mode === 'credit_paid' && !hasEnoughCoins}
                  className="px-5 py-2.5 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-colors shadow-sm disabled:opacity-40"
                >
                  Confirm & Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
