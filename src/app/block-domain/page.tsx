'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';
import { useToast } from '@/lib/toast-context';
import { ShieldAlert, Ban, CheckCircle2, Lock, ArrowRight, HelpCircle } from 'lucide-react';

export default function BlockDomainPage() {
  const { success, error: toastError } = useToast();
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('owner_request');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [blockedDomain, setBlockedDomain] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) {
      toastError('Validation Error', 'Please enter a valid website domain.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/block-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: domain.trim(),
          requesterEmail: email.trim(),
          reason: `${reason}: ${notes.trim()}`.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        success('Domain Permanently Blocklisted', data.message || 'Your domain has been opted out.');
        setSubmitted(true);
        setBlockedDomain(data.domain || domain.trim());
      } else {
        toastError('Opt-Out Failed', data.error || 'Failed to block domain.');
      }
    } catch {
      toastError('Network Error', 'Could not reach opt-out server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="space-y-4 border-b border-slate-200 dark:border-white/10 pb-8 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-500/20">
            <Ban className="w-3.5 h-3.5" />
            <span>Site Owner Rights & Domain Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Public Domain Opt-Out & Blocklist
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium max-w-2xl">
            TrafiLoop respects all webmasters and content creators. If you own a website or publication and do not want it submitted or exchanged on TrafiLoop.org, submit your domain below to permanently block it.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/20 p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Domain Permanently Blocklisted</h2>
              <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                {blockedDomain}
              </p>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
              Any active campaigns pointing to <code className="font-bold">{blockedDomain}</code> or any of its subpages have been auto-quarantined, and no new campaigns can ever be launched for this domain.
            </p>
            <div className="pt-4">
              <button
                onClick={() => {
                  setSubmitted(false);
                  setDomain('');
                  setEmail('');
                  setNotes('');
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-white/15 transition-colors"
              >
                Block Another Domain
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Website Domain to Block <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="example.com or myblog.blogspot.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Enter your root domain or subdomain. All URL variations (https, http, subpages) will be blocked.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Webmaster / Contact Email <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="webmaster@yourdomain.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:border-brand"
                />
                <p className="text-[11px] text-slate-500">
                  Used exclusively to send a confirmation receipt of this opt-out.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Reason for Opt-Out
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white text-xs focus:outline-none focus:border-brand"
                >
                  <option value="owner_request">I am the site owner and do not want peer traffic</option>
                  <option value="adsense_protection">I run Google AdSense / monetization and want to prevent any exchange views</option>
                  <option value="content_policy">Brand & reputation protection</option>
                  <option value="other">Other reason</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Additional Notes <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional details for administration..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:border-brand"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-2xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-600/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>{submitting ? 'Applying Domain Block...' : 'Permanently Block Domain from TrafiLoop'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <HelpCircle className="w-4 h-4 text-brand" />
            <span>How TrafiLoop Domain Opt-Out Works</span>
          </div>
          <ul className="space-y-2 text-slate-600 dark:text-slate-400 font-medium list-disc pl-5">
            <li><strong>Immediate Enforcement:</strong> The submitted domain is instantly committed to our immutable domain blocklist table.</li>
            <li><strong>Pre-Campaign Blocking:</strong> Our campaign validation engine checks the domain blocklist on every submission and blocks matching URLs with an error.</li>
            <li><strong>Active Quarantine:</strong> Any campaigns that might have been scheduled with this domain are immediately paused and removed from the discovery feed.</li>
            <li><strong>Dispute Resolution:</strong> If you ever wish to unblock your domain in the future, contact <a href="mailto:info@trafiloop.org" className="text-brand hover:underline font-bold">info@trafiloop.org</a> from an email address matching the domain.</li>
          </ul>
        </div>
      </main>

      <Footer />
    </div>
  );
}
