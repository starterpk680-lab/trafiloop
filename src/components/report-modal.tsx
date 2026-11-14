'use client';

import React, { useState } from 'react';
import { ShieldAlert, X, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { FraudCategory } from '@/types';

interface ReportModalProps {
  campaignId: string;
  campaignTitle: string;
  onClose: () => void;
}

export function ReportModal({ campaignId, campaignTitle, onClose }: ReportModalProps) {
  const { reportScam } = useApp();
  const [category, setCategory] = useState<FraudCategory>('malicious_redirect');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setErrorMsg('Please provide a brief explanation of the issue.');
      return;
    }

    setIsSubmitting(true);
    const res = reportScam({
      campaignId,
      category,
      description,
      evidence: { timestamp: new Date().toISOString() },
    });

    setIsSubmitting(false);
    if (res.success) {
      setSubmitted(true);
    } else {
      setErrorMsg(res.error || 'Failed to submit report.');
    }
  };

  return (
    <div className="fixed inset-0 z-60 bg-neutral-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-neutral-700 bg-neutral-900 p-6 text-neutral-100 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2 text-neutral-100 font-bold text-base">
            <ShieldAlert className="w-5 h-5 text-neutral-300" />
            <span>Report Scam or Policy Violation</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-neutral-100" />
            </div>
            <h4 className="font-bold text-base text-neutral-100">
              Report Submitted for Review
            </h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
              Thank you for keeping TrafiLoop safe. Our automated circuit breaker monitors reports: if 3+ verified members report this campaign, it is immediately quarantined and escrow is investigated.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 rounded-lg bg-neutral-100 text-neutral-900 font-bold text-xs hover:bg-neutral-200 transition-colors"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-xs text-neutral-400">
              Reporting Campaign:{' '}
              <strong className="text-neutral-200">{campaignTitle}</strong>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Reason Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FraudCategory)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs focus:outline-hidden focus:ring-1 focus:ring-neutral-400"
              >
                <option value="malicious_redirect">Malicious Redirect / Phishing</option>
                <option value="frame_busting">Frame-Busting / Auto-Close Script</option>
                <option value="broken_url">Broken or Private URL</option>
                <option value="bot_fake_account">Bot / Fake Engagement Account</option>
                <option value="unsafe_prohibited">Unsafe / Prohibited Content</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Incident Description & Evidence Details
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what happened (e.g., target redirected to an offsite malware page, or video was set to private)..."
                className="w-full px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs focus:outline-hidden focus:ring-1 focus:ring-neutral-400 placeholder:text-neutral-600"
              />
            </div>

            {/* Circuit Breaker Notice */}
            <div className="p-3 rounded-lg border border-neutral-800 bg-neutral-950 flex items-start gap-2 text-[11px] text-neutral-400">
              <AlertOctagon className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
              <span>
                <strong>Auto-Flag Circuit Breaker:</strong> If 3 unique verified users report this campaign, its status is automatically moved to <code>flagged_under_review</code>. False reporting lowers user trust scores.
              </span>
            </div>

            {errorMsg && (
              <div className="p-2 rounded bg-neutral-950 border border-neutral-800 text-xs text-neutral-300">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-800 text-xs text-neutral-300 hover:text-neutral-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-900 font-bold text-xs hover:bg-neutral-200 transition-colors shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
