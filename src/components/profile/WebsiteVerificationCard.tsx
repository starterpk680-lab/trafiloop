'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import confetti from 'canvas-confetti';
import {
  Globe,
  CheckCircle2,
  Copy,
  Check,
  FileCode,
  FileText,
  Network,
  Download,
  RotateCw,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface VerificationDetails {
  domain?: string;
  url?: string;
  isVerified: boolean;
  token: string;
  verifiedAt?: string | null;
  method?: 'meta_tag' | 'file_upload' | 'dns_txt' | null;
}

export function WebsiteVerificationCard() {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError, info } = useToast();

  const [details, setDetails] = useState<VerificationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'meta_tag' | 'file_upload' | 'dns_txt'>('meta_tag');
  const [verifying, setVerifying] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchDetails = async () => {
    try {
      const res = await fetch('/api/user/verify-website');
      if (res.ok) {
        const data = await res.json();
        setDetails(data.details);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    info('Copied!', 'Verification string copied to clipboard.');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleDownloadTxt = () => {
    if (!details?.token) return;
    const content = `trafiloop-verification-token=${details.token}\nwebsite=${details.domain}\ngenerated_at=${new Date().toISOString()}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trafiloop-${details.token}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    success('Downloaded', `Saved trafiloop-${details.token}.txt to your downloads.`);
  };

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const res = await fetch('/api/user/verify-website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: activeTab }),
      });

      const data = await res.json();
      setVerifying(false);

      if (res.ok && data.success) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#6366F1', '#38BDF8'],
        });
        success('Website Ownership Verified!', '+30 Bonus Credits deposited into your wallet.');
        setDetails((prev) =>
          prev
            ? {
                ...prev,
                isVerified: true,
                verifiedAt: data.verifiedAt,
                method: activeTab,
              }
            : null
        );
        refreshUser();
      } else {
        toastError('Verification Failed', data.error || 'Could not verify domain ownership.');
      }
    } catch {
      setVerifying(false);
      toastError('Network Error', 'Failed to reach verification service.');
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 flex items-center justify-center gap-2 text-xs text-slate-500">
        <RotateCw className="w-4 h-4 animate-spin text-brand" />
        <span>Loading website verification...</span>
      </div>
    );
  }

  const domain = details?.domain || user?.website_domain || 'yourwebsite.com';
  const token = details?.token || '9f8a7b6c5d';
  const metaTagSnippet = `<meta name="trafiloop-verification" content="${token}" />`;
  const dnsTxtSnippet = `trafiloop-verify=${token}`;
  const fileName = `trafiloop-${token}.txt`;
  const fileUrl = `https://${domain}/${fileName}`;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Optional Publisher Milestone (+30 Points)</span>
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 pt-1">
            <span>Website Ownership Verification</span>
            {details?.isVerified && (
              <span className="text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Confirm you own <strong>{domain}</strong> to earn +30 bonus credits and display your site in our Verified Publishers showcase.
          </p>
        </div>

        {details?.isVerified ? (
          <div className="px-5 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Verified Publisher</span>
          </div>
        ) : (
          <div className="px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>+30 Bonus Coins Upon Verification</span>
          </div>
        )}
      </div>

      {details?.isVerified ? (
        /* Verified State */
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                {domain} is Verified!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Verified via {details.method ? details.method.replace('_', ' ') : 'ownership check'}. You can launch unlimited exchange campaigns for this root domain and any subpages.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400 pt-2 border-t border-emerald-500/20">
            <span>Token: {details.token}</span>
            <span>•</span>
            <a
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline flex items-center gap-1"
            >
              <span>Visit Live Website</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : (
        /* Unverified State: 3 Verification Tabs */
        <div className="space-y-6">
          {/* Method Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
            <button
              onClick={() => setActiveTab('meta_tag')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'meta_tag'
                  ? 'bg-white dark:bg-obsidian-card text-brand dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileCode className="w-4 h-4" />
              <span>HTML Meta Tag</span>
            </button>

            <button
              onClick={() => setActiveTab('file_upload')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'file_upload'
                  ? 'bg-white dark:bg-obsidian-card text-brand dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>TXT File Upload</span>
            </button>

            <button
              onClick={() => setActiveTab('dns_txt')}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'dns_txt'
                  ? 'bg-white dark:bg-obsidian-card text-brand dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Network className="w-4 h-4" />
              <span>DNS TXT Record</span>
            </button>
          </div>

          {/* TAB 1: HTML Meta Tag */}
          {activeTab === 'meta_tag' && (
            <div className="space-y-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas p-5 border border-slate-200 dark:border-white/5 text-xs">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-900 dark:text-white block">
                  Method 1: HTML Meta Tag (Easiest for Bloggers, WordPress, Wix &amp; Ghost)
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Paste the verification tag inside the <code>&lt;head&gt;</code> element of your homepage (<code>https://{domain}</code>), before the first <code>&lt;body&gt;</code> section.
                </p>
              </div>

              <div className="relative rounded-xl bg-slate-900 dark:bg-black/60 p-3.5 font-mono text-[11px] text-emerald-400 flex items-center justify-between gap-3 border border-slate-800">
                <span className="truncate">{metaTagSnippet}</span>
                <button
                  onClick={() => handleCopy(metaTagSnippet, 'meta')}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-sans text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {copiedKey === 'meta' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'meta' ? 'Copied' : 'Copy Tag'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500">
                Once saved on your live site, click <strong>Verify Ownership Now</strong> below.
              </p>
            </div>
          )}

          {/* TAB 2: TXT File Upload */}
          {activeTab === 'file_upload' && (
            <div className="space-y-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas p-5 border border-slate-200 dark:border-white/5 text-xs">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-900 dark:text-white block">
                  Method 2: TXT File Upload (Easiest for cPanel, Apache, Nginx &amp; Static Sites)
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Download the verification file below and upload it to the root directory (<code>public_html</code> or <code>www</code>) of <strong>{domain}</strong>.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-5 h-5 text-brand shrink-0" />
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-slate-900 dark:text-white block truncate">
                      {fileName}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono truncate block">
                      Target URL: {fileUrl}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadTxt}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-brand/20 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .txt</span>
                  </button>
                  <button
                    onClick={() => handleCopy(token, 'token')}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === 'token' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'token' ? 'Copied' : 'Copy Token'}</span>
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Confirm you can open <code>{fileUrl}</code> in your browser, then click <strong>Verify Ownership Now</strong>.
              </p>
            </div>
          )}

          {/* TAB 3: DNS TXT Record */}
          {activeTab === 'dns_txt' && (
            <div className="space-y-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas p-5 border border-slate-200 dark:border-white/5 text-xs">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-900 dark:text-white block">
                  Method 3: DNS TXT Record (Best for Root Domains &amp; Cloudflare / Namecheap / GoDaddy)
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Add a new DNS record in your domain registrar or Cloudflare dashboard with the following values:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/5">
                  <span className="text-[10px] text-slate-500 uppercase font-mono block">Record Type</span>
                  <span className="font-mono font-black text-slate-900 dark:text-white">TXT</span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/5">
                  <span className="text-[10px] text-slate-500 uppercase font-mono block">Host / Name</span>
                  <span className="font-mono font-black text-slate-900 dark:text-white">@ (or leave empty)</span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono block">Value / Content</span>
                    <span className="font-mono font-black text-slate-900 dark:text-white truncate block max-w-[140px]">
                      {dnsTxtSnippet}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(dnsTxtSnippet, 'dns')}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
                  >
                    {copiedKey === 'dns' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Note: DNS changes can take 1 to 5 minutes to propagate across nameservers.
              </p>
            </div>
          )}

          {/* Action Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <span className="text-xs text-slate-500 font-medium text-center sm:text-left">
              Verification is voluntary, but unlocks <strong>+30 points</strong> and verified publisher ranking.
            </span>

            <button
              onClick={handleVerify}
              disabled={verifying}
              className="w-full sm:w-auto px-7 py-3 rounded-2xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              {verifying ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Checking Verification on {domain}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Verify Ownership Now (+30 Coins)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
