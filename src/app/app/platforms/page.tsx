'use client';

import React, { useState } from 'react';
import { 
  Share2, 
  Youtube, 
  Instagram, 
  Layers, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  AlertCircle, 
  Sparkles 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';

export default function ConnectedPlatformsPage() {
  const { 
    currentUser, 
    socialAccounts, 
    connectSocialAccount, 
    disconnectSocialAccount 
  } = useApp();

  const [connectModalPlatform, setConnectModalPlatform] = useState<'youtube' | 'instagram' | 'tiktok' | null>(null);
  const [handleInput, setHandleInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!currentUser) return null;

  const platforms: Array<{
    id: 'youtube' | 'instagram' | 'tiktok';
    name: string;
    icon: React.ElementType;
    description: string;
    samplePlaceholder: string;
  }> = [
    {
      id: 'youtube',
      name: 'YouTube Channel',
      icon: Youtube,
      description: 'Enables YouTube watch-time exchange, verified likes, and subscriber loops.',
      samplePlaceholder: '@YourChannelName or Channel ID',
    },
    {
      id: 'instagram',
      name: 'Instagram Profile',
      icon: Instagram,
      description: 'Enables Instagram post dwell, carousel views, and verified profile follows.',
      samplePlaceholder: '@your_instagram_handle',
    },
    {
      id: 'tiktok',
      name: 'TikTok Creator Account',
      icon: Layers,
      description: 'Enables TikTok short-form video watch-time loops and follower exchanges.',
      samplePlaceholder: '@your_tiktok_creator',
    },
  ];

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectModalPlatform || !handleInput.trim()) return;

    setErrorMsg(null);
    const res = connectSocialAccount(connectModalPlatform, handleInput.trim());
    if (res.success) {
      setSuccessMsg(`Successfully connected and verified your ${connectModalPlatform.toUpperCase()} account!`);
      setConnectModalPlatform(null);
      setHandleInput('');
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setErrorMsg(res.error || 'Failed to connect account.');
    }
  };

  const handleDisconnect = (p: 'youtube' | 'instagram' | 'tiktok') => {
    if (confirm(`Are you sure you want to disconnect your ${p.toUpperCase()} account? You will not be able to participate in ${p} queues until reconnected.`)) {
      disconnectSocialAccount(p);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <Share2 className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>Connected Platform Accounts</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Authenticate your social channels. Creators receive authentic engagement only from verified, signed-in user profiles.
          </p>
        </div>

        <div className="font-mono text-xs font-bold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 self-start md:self-auto">
          Strict Zero-Cross Contamination Silos
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-xs text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="font-mono text-xs">✕</button>
        </div>
      )}

      {/* Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {platforms.map((p) => {
          const Icon = p.icon;
          const connected = socialAccounts.find((s) => s.platform === p.id && s.is_connected);

          return (
            <div
              key={p.id}
              className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 flex flex-col justify-between space-y-6 shadow-xs"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
                  </div>
                  <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                    connected
                      ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700'
                      : 'bg-neutral-200/70 dark:bg-neutral-800 text-neutral-500'
                  }`}>
                    {connected ? 'CONNECTED & VERIFIED' : 'NOT CONNECTED'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-base text-neutral-900 dark:text-neutral-100">
                    {p.name}
                  </h3>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {p.description}
                  </p>
                </div>

                {connected && (
                  <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 space-y-1">
                    <div className="text-[11px] text-neutral-500">Verified Platform Handle:</div>
                    <div className="font-mono font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                      <span>{connected.handle}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400 font-mono pt-1">
                      Verified: {new Date(connected.verified_at).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>

              <div>
                {connected ? (
                  <button
                    onClick={() => handleDisconnect(p.id)}
                    className="w-full py-2 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-bold text-neutral-800 dark:text-neutral-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Disconnect Account</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setConnectModalPlatform(p.id);
                      setHandleInput('');
                      setErrorMsg(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Connect {p.name.split(' ')[0]}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Connection Modal Drawer */}
      {connectModalPlatform && (
        <div className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-neutral-700 bg-neutral-900 p-6 text-neutral-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-base capitalize">
                <span>Connect {connectModalPlatform} Account</span>
              </div>
              <button
                onClick={() => setConnectModalPlatform(null)}
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConnectSubmit} className="space-y-4">
              <p className="text-xs text-neutral-400 leading-relaxed">
                Enter your public handle or username for {connectModalPlatform.toUpperCase()}. Your account will be cryptographically bound to your TrafiLoop viewer sessions.
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-300">
                  {connectModalPlatform.toUpperCase()} Handle / Username
                </label>
                <input
                  type="text"
                  required
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="@yourhandle"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400 font-mono"
                />
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded bg-neutral-950 border border-neutral-800 text-xs text-neutral-300">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConnectModalPlatform(null)}
                  className="px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-800 text-xs text-neutral-300 hover:text-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-900 font-bold text-xs hover:bg-neutral-200 shadow-sm"
                >
                  Verify & Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
