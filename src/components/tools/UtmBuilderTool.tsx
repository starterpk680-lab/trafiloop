'use client';

import React, { useState, useMemo } from 'react';
import { Link2, Copy, Check, RotateCcw, Sparkles } from 'lucide-react';

export function UtmBuilderTool() {
  const [baseUrl, setBaseUrl] = useState('https://yourwebsite.com/blog-post');
  const [source, setSource] = useState('google');
  const [medium, setMedium] = useState('cpc');
  const [campaign, setCampaign] = useState('spring_launch');
  const [utmId, setUtmId] = useState('');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [forceLowercase, setForceLowercase] = useState(true);
  const [copied, setCopied] = useState(false);

  const normalizeVal = (val: string) => {
    const trimmed = val.trim();
    return forceLowercase ? trimmed.toLowerCase() : trimmed;
  };

  const generatedUrl = useMemo(() => {
    const raw = baseUrl.trim();
    if (!raw) return '';
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const url = new URL(normalized);
      if (source.trim()) url.searchParams.set('utm_source', normalizeVal(source));
      if (medium.trim()) url.searchParams.set('utm_medium', normalizeVal(medium));
      if (campaign.trim()) url.searchParams.set('utm_campaign', normalizeVal(campaign));
      if (utmId.trim()) url.searchParams.set('utm_id', normalizeVal(utmId));
      if (term.trim()) url.searchParams.set('utm_term', normalizeVal(term));
      if (content.trim()) url.searchParams.set('utm_content', normalizeVal(content));
      return url.toString();
    } catch {
      return '';
    }
  }, [baseUrl, source, medium, campaign, utmId, term, content, forceLowercase]);

  const handleCopy = () => {
    if (!generatedUrl) return;
    navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyPreset = (preset: 'trafiloop' | 'google' | 'social' | 'newsletter') => {
    if (preset === 'trafiloop') {
      setSource('trafiloop');
      setMedium('referral');
      setCampaign('dwell_exchange');
    } else if (preset === 'google') {
      setSource('google');
      setMedium('cpc');
      setCampaign('search_campaign');
    } else if (preset === 'social') {
      setSource('instagram');
      setMedium('social');
      setCampaign('bio_link');
    } else {
      setSource('newsletter');
      setMedium('email');
      setCampaign('weekly_digest');
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Google Analytics UTM Code Generator (GA4)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generate clean tracking links with UTM parameters for Google Analytics 4 reports.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => applyPreset('google')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            Google Ads
          </button>
          <button
            type="button"
            onClick={() => applyPreset('trafiloop')}
            className="px-2.5 py-1 rounded-lg bg-brand/10 text-brand hover:bg-brand/20 transition-colors"
          >
            TrafiLoop
          </button>
          <button
            type="button"
            onClick={() => applyPreset('social')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            Social
          </button>
          <button
            type="button"
            onClick={() => applyPreset('newsletter')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            Email
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="md:col-span-2 space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Website URL <span className="text-rose-500">*</span>
          </label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://example.com/landing-page"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign Source (utm_source) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="e.g. google, trafiloop, newsletter"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign Medium (utm_medium) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            placeholder="e.g. cpc, banner, email, referral"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign Name (utm_campaign)
          </label>
          <input
            type="text"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            placeholder="e.g. product_launch, spring_sale"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign ID (utm_id) — GA4 Optional
          </label>
          <input
            type="text"
            value={utmId}
            onChange={(e) => setUtmId(e.target.value)}
            placeholder="e.g. cmp_2026_01"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign Term (utm_term) — Optional
          </label>
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="e.g. free_traffic_exchange"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-800 dark:text-slate-200">
            Campaign Content (utm_content) — Optional
          </label>
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="e.g. header_cta, sidebar_banner"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
        <input
          type="checkbox"
          checked={forceLowercase}
          onChange={(e) => setForceLowercase(e.target.checked)}
          className="accent-brand"
        />
        <span>Auto-convert UTM parameters to lowercase (prevents split GA4 reports)</span>
      </label>

      {/* Generated Output */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            Generated Google Analytics Tracking URL
          </span>
          <button
            type="button"
            onClick={() => {
              setBaseUrl('https://yourwebsite.com/blog-post');
              setSource('google');
              setMedium('cpc');
              setCampaign('spring_launch');
              setUtmId('');
              setTerm('');
              setContent('');
            }}
            className="text-slate-500 hover:text-slate-800 dark:hover:text-white inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="p-3 rounded-xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 font-mono text-xs text-slate-800 dark:text-emerald-400 break-all select-all">
          {generatedUrl || 'Enter a valid destination URL above to generate your UTM link.'}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!generatedUrl}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover disabled:opacity-50 text-white shadow-md shadow-brand/20 transition-all inline-flex items-center justify-center gap-2"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Tracking URL!' : 'Copy Generated UTM URL'}</span>
        </button>
      </div>
    </div>
  );
}
