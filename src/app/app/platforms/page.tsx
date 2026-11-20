'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { PLATFORM_INFO } from '@/lib/constants';
import {
  Share2,
  Youtube,
  Instagram,
  Video,
  CheckCircle2,
  ShieldCheck,
  Plus,
  Trash2,
  Lock,
  ExternalLink,
} from 'lucide-react';

export default function ConnectedPlatformsPage() {
  const { user, socialAccounts, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [connectingPlatform, setConnectingPlatform] = useState<'youtube' | 'instagram' | 'tiktok' | null>(null);
  const [handleInput, setHandleInput] = useState('');
  const [loading, setLoading] = useState(false);

  const getAccount = (platform: string) =>
    socialAccounts.find((s) => s.platform === platform && s.is_connected);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectingPlatform || !handleInput.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/platforms/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: connectingPlatform,
          handle: handleInput.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toastError('Connection Failed', data.error || 'Could not bind platform account');
      } else {
        success('Platform Connected', data.message);
        setConnectingPlatform(null);
        setHandleInput('');
        await refreshUser();
      }
    } catch {
      toastError('Network Error', 'Failed to connect account');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async (platform: 'youtube' | 'instagram' | 'tiktok') => {
    try {
      const res = await fetch('/api/platforms/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      });
      if (res.ok) {
        success('Platform Disconnected', `Unlinked your ${platform.toUpperCase()} profile.`);
        await refreshUser();
      }
    } catch {
      toastError('Error', 'Failed to disconnect');
    }
  };

  const platforms = [
    {
      id: 'youtube' as const,
      name: 'YouTube',
      icon: Youtube,
      color: 'text-rose-600 dark:text-rose-500',
      bgColor: 'bg-rose-50 dark:bg-rose-500/10',
      borderColor: 'border-rose-200 dark:border-rose-500/30',
      description: 'Required to earn from YouTube watch queues and launch watch-time campaigns.',
      exampleHandle: '@YourChannelName',
    },
    {
      id: 'instagram' as const,
      name: 'Instagram',
      icon: Instagram,
      color: 'text-pink-600 dark:text-pink-500',
      bgColor: 'bg-pink-50 dark:bg-pink-500/10',
      borderColor: 'border-pink-200 dark:border-pink-500/30',
      description: 'Required to participate in Instagram post and Reel engagement loops.',
      exampleHandle: '@your_instagram_handle',
    },
    {
      id: 'tiktok' as const,
      name: 'TikTok',
      icon: Video,
      color: 'text-teal-600 dark:text-teal-400',
      bgColor: 'bg-teal-50 dark:bg-teal-500/10',
      borderColor: 'border-teal-200 dark:border-teal-500/30',
      description: 'Required to earn from TikTok video completion queues and follower loops.',
      exampleHandle: '@your_tiktok_creator',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Connected Platforms
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
          Bind your verified YouTube, Instagram, and TikTok accounts. In-site handle verification guarantees authentic human engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {platforms.map((p) => {
          const Icon = p.icon;
          const account = getAccount(p.id);

          return (
            <div
              key={p.id}
              className={`rounded-3xl border bg-white dark:bg-obsidian-card p-6 flex flex-col justify-between space-y-6 shadow-sm transition-all ${
                account ? 'border-emerald-500/40 shadow-emerald-500/10' : 'border-slate-200 dark:border-obsidian-border'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-2xl ${p.bgColor} ${p.color} border ${p.borderColor}`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  {account ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Connected</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5">
                      <span>Not Linked</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">{p.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed font-medium">{p.description}</p>
                </div>

                {account && (
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 text-xs space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold block">Verified Handle:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-200 block truncate">{account.handle}</span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block pt-0.5">
                      ✓ Active session bound
                    </span>
                  </div>
                )}
              </div>

              <div>
                {account ? (
                  <button
                    onClick={() => handleDisconnect(p.id)}
                    className="w-full py-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Disconnect Account</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setConnectingPlatform(p.id);
                      setHandleInput('');
                    }}
                    className="w-full py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect {p.name}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Connect Modal */}
      {connectingPlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Connect {connectingPlatform.toUpperCase()} Profile
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
              Enter your public creator handle to authenticate. Campaign creators will verify this handle during engagement confirmation.
            </p>

            <form onSubmit={handleConnect} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Creator Handle</label>
                <input
                  type="text"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="@your_handle"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectingPlatform(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all"
                >
                  {loading ? 'Verifying...' : 'Bind & Authenticate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
