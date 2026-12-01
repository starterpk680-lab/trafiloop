'use client';

import React, { useState } from 'react';
import { Campaign, FraudReasonCategory } from '@/lib/types';
import { useToast } from '@/lib/toast-context';
import { AlertTriangle, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { InlineError } from '../ui/InlineError';

interface ReportModalProps {
  campaign: Campaign | null;
  isOpen: boolean;
  onClose: () => void;
  onReportSubmitted?: () => void;
}

export function ReportModal({ campaign, isOpen, onClose, onReportSubmitted }: ReportModalProps) {
  const { success, error: toastError } = useToast();
  const [reason, setReason] = useState<FraudReasonCategory>('malicious_redirect');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  if (!isOpen || !campaign) return null;

  const reasons: { id: FraudReasonCategory; label: string; desc: string }[] = [
    {
      id: 'malicious_redirect',
      label: 'Malicious Redirect / Phishing',
      desc: 'Target URL redirects to an unlisted phishing site, deceptive malware, or credential harvesting page.',
    },
    {
      id: 'frame_busting',
      label: 'Frame-Busting / Auto-Close Script',
      desc: 'Site forces top navigation hijack, attempts to crash the viewer stage, or closes child tabs.',
    },
    {
      id: 'broken_link',
      label: 'Broken or Private Link',
      desc: 'The link returns 404, has been taken down, or is set to private on social platforms.',
    },
    {
      id: 'bot_fake_account',
      label: 'Bot or Fake Platform Account',
      desc: 'Social campaign belongs to an automated bot or banned account violating community guidelines.',
    },
    {
      id: 'prohibited_content',
      label: 'Prohibited Content / Terms Violation',
      desc: 'Adult content, illegal goods, harassment, or severe spam.',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    if (description.trim().length < 10) {
      setInlineError('Please provide at least 10 characters explaining why this campaign violates terms.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          reasonCategory: reason,
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setInlineError(data.error || 'Failed to submit report');
        setSubmitting(false);
        return;
      }

      success(
        'Scam Report Filed',
        data.autoFlagged
          ? 'Circuit breaker triggered: Campaign auto-flagged and removed from queue.'
          : 'Thank you for protecting the platform. Our security team will review it.'
      );

      onReportSubmitted?.();
      onClose();
    } catch {
      setInlineError('Network error while filing report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 sm:p-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-semantic-crimson/15 text-semantic-crimson border border-semantic-crimson/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Report Scam / Malicious Campaign</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Reports trigger automated circuit breakers at 3 verified flags.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas/60 p-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400 font-semibold">Reporting Campaign:</span>
          <p className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{campaign.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">{campaign.target_url}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-300">Violation Category</label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {reasons.map((r) => (
                <label
                  key={r.id}
                  className={`flex items-start gap-3 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    reason === r.id
                      ? 'border-semantic-crimson bg-semantic-crimson/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/15 bg-slate-50 dark:bg-obsidian-canvas text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="report_reason"
                    checked={reason === r.id}
                    onChange={() => setReason(r.id)}
                    className="mt-0.5 accent-semantic-crimson"
                  />
                  <div>
                    <span className="font-bold block text-slate-900 dark:text-white">{r.label}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block mt-0.5">{r.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-300">Evidence & Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what occurred (e.g., page redirected to malware, auto-closed, popup spam)..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-semantic-crimson resize-none"
            />
          </div>

          <InlineError message={inlineError} />

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-semantic-crimson hover:bg-rose-600 text-white shadow-md shadow-rose-950/20 transition-all flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit Fraud Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
