'use client';

import React, { useState, useEffect } from 'react';
import { VerifiedAsset, AssetType } from '@/lib/types';
import { useToast } from '@/lib/toast-context';
import {
  ShieldCheck,
  Plus,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Globe,
  Youtube,
  Instagram,
  Video,
  RotateCw,
  ExternalLink,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export function VerifiedAssetsManager() {
  const { success, error: toastError, info } = useToast();
  const [assets, setAssets] = useState<VerifiedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [assetType, setAssetType] = useState<AssetType>('website');
  const [identifier, setIdentifier] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchAssets = async () => {
    try {
      const res = await fetch('/api/assets');
      if (res.ok) {
        const data = await res.json();
        setAssets(data.assets || []);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    success('Copied to Clipboard', text);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleRegisterAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      toastError('Validation Error', 'Please enter a website domain or channel handle.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetType,
          identifier: identifier.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        success('Asset Registered', 'Now complete verification below to activate.');
        setIdentifier('');
        setShowAddForm(false);
        await fetchAssets();
      } else {
        toastError('Registration Failed', data.error || 'Could not register asset.');
      }
    } catch {
      toastError('Network Error', 'Failed to reach verification server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAsset = async (asset: VerifiedAsset, method?: 'meta_tag' | 'dns_txt' | 'social_bio') => {
    setVerifyingId(asset.id);
    try {
      const res = await fetch('/api/assets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: asset.id,
          method,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        success('Ownership Verified!', data.message || 'Your asset is verified and active.');
        await fetchAssets();
      } else {
        toastError('Verification Incomplete', data.error || 'Token not detected yet.');
      }
    } catch {
      toastError('Network Error', 'Verification check failed.');
    } finally {
      setVerifyingId(null);
    }
  };

  const getAssetIcon = (type: AssetType) => {
    switch (type) {
      case 'youtube':
        return <Youtube className="w-4 h-4 text-rose-500" />;
      case 'instagram':
        return <Instagram className="w-4 h-4 text-pink-500" />;
      case 'tiktok':
        return <Video className="w-4 h-4 text-cyan-400" />;
      default:
        return <Globe className="w-4 h-4 text-sky-500" />;
    }
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Asset Ownership Verification
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Prove ownership of websites, YouTube channels, or social profiles before launching active campaigns.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Cancel' : 'Add New Asset'}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleRegisterAsset} className="p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Asset Type</label>
              <select
                value={assetType}
                onChange={(e) => setAssetType(e.target.value as AssetType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-white dark:bg-obsidian-card text-xs text-slate-900 dark:text-white focus:outline-none focus:border-brand"
              >
                <option value="website">Website Domain</option>
                <option value="youtube">YouTube Channel</option>
                <option value="instagram">Instagram Account</option>
                <option value="tiktok">TikTok Profile</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {assetType === 'website' ? 'Domain (e.g., example.com)' : 'Handle or Channel ID (e.g., @mychannel)'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={assetType === 'website' ? 'myblog.blogspot.com' : '@creatorhandle'}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-white dark:bg-obsidian-card text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-xs transition-all disabled:opacity-50"
            >
              {submitting ? 'Registering...' : 'Register Asset'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400 font-bold">
          Loading verified assets...
        </div>
      ) : assets.length === 0 ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 dark:border-white/10 text-center space-y-3">
          <Globe className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Verified Assets Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Register and verify your website or creator channel above before launching discovery campaigns.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {assets.map((asset) => {
            const isVerified = asset.status === 'verified';
            const metaTagSnippet = `<meta name="trafiloop-verification" content="${asset.verification_token}" />`;
            const dnsTxtSnippet = `trafiloop-verify=${asset.verification_token}`;

            return (
              <div
                key={asset.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-obsidian-canvas/50 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 shadow-xs">
                      {getAssetIcon(asset.asset_type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                          {asset.identifier}
                        </span>
                        <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 font-mono">
                          {asset.asset_type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {isVerified ? `Verified on ${new Date(asset.verified_at || asset.created_at).toLocaleDateString()}` : 'Awaiting verification code confirmation'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified & Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pending Verification</span>
                      </span>
                    )}
                  </div>
                </div>

                {!isVerified && (
                  <div className="p-4 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/5 space-y-3 text-xs">
                    {asset.asset_type === 'website' ? (
                      <>
                        <p className="font-medium text-slate-600 dark:text-slate-400">
                          Choose either verification method and click <strong>Verify Domain</strong>:
                        </p>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            <span>Option 1: HTML &lt;head&gt; Meta Tag</span>
                            <button
                              onClick={() => handleCopy(metaTagSnippet, `meta-${asset.id}`)}
                              className="text-brand hover:underline flex items-center gap-1"
                            >
                              {copiedKey === `meta-${asset.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              <span>Copy Tag</span>
                            </button>
                          </div>
                          <pre className="p-2.5 rounded-lg bg-slate-900 text-sky-300 font-mono text-[11px] overflow-x-auto">
                            {metaTagSnippet}
                          </pre>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            <span>Option 2: DNS TXT Record</span>
                            <button
                              onClick={() => handleCopy(dnsTxtSnippet, `dns-${asset.id}`)}
                              className="text-brand hover:underline flex items-center gap-1"
                            >
                              {copiedKey === `dns-${asset.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              <span>Copy TXT</span>
                            </button>
                          </div>
                          <pre className="p-2.5 rounded-lg bg-slate-900 text-sky-300 font-mono text-[11px] overflow-x-auto">
                            {dnsTxtSnippet}
                          </pre>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2">
                          <button
                            onClick={() => handleVerifyAsset(asset, 'meta_tag')}
                            disabled={verifyingId === asset.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white transition-all flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${verifyingId === asset.id ? 'animate-spin' : ''}`} />
                            <span>Verify via Meta Tag</span>
                          </button>
                          <button
                            onClick={() => handleVerifyAsset(asset, 'dns_txt')}
                            disabled={verifyingId === asset.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white hover:bg-slate-300 transition-all flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${verifyingId === asset.id ? 'animate-spin' : ''}`} />
                            <span>Verify via DNS TXT</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="font-medium text-slate-600 dark:text-slate-400">
                          Paste code <code className="font-bold text-brand bg-brand/10 px-1 py-0.5 rounded font-mono">{asset.verification_token}</code> into your public channel bio or video description, then click verify:
                        </p>

                        <div className="flex items-center gap-2">
                          <input
                            readOnly
                            value={asset.verification_token}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono text-xs w-40"
                          />
                          <button
                            onClick={() => handleCopy(asset.verification_token, `token-${asset.id}`)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-200 dark:bg-white/10 hover:bg-slate-300 text-slate-800 dark:text-white flex items-center gap-1"
                          >
                            {copiedKey === `token-${asset.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            <span>Copy Code</span>
                          </button>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={() => handleVerifyAsset(asset, 'social_bio')}
                            disabled={verifyingId === asset.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white transition-all flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${verifyingId === asset.id ? 'animate-spin' : ''}`} />
                            <span>Verify Public Bio / Description</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
