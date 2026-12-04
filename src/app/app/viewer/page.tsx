'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Campaign, ExchangeSession } from '@/lib/types';
import { ViewerStage } from '@/components/viewer/ViewerStage';
import { RotateCw, AlertCircle, ArrowLeft } from 'lucide-react';

function ViewerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const campaignId = searchParams.get('campaignId');
  const returnId = searchParams.get('returnId');

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [session, setSession] = useState<ExchangeSession | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!campaignId && !returnId) {
      setErrorMsg('No campaign or 1:1 return visit ID specified');
      setLoading(false);
      return;
    }

    async function initSession() {
      try {
        setLoading(true);

        const cacheKey = returnId ? `trafiloop_return_${returnId}` : `trafiloop_session_${campaignId}`;
        // Fast-path: use pre-initialized session handed off by /app/watch or /app/views-for-views
        if (typeof window !== 'undefined') {
          try {
            const cachedRaw = sessionStorage.getItem(cacheKey);
            if (cachedRaw) {
              sessionStorage.removeItem(cacheKey);
              const cached = JSON.parse(cachedRaw);
              if (cached?.campaign && cached?.session && Date.now() - (cached.ts || 0) < 30000) {
                setCampaign(cached.campaign);
                setSession(cached.session);
                setLoading(false);
                return;
              }
            }
          } catch {
            // fallback to network call
          }
        }

        const res = await fetch('/api/exchange/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(returnId ? { returnId } : { campaignId }),
        });

        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || 'Failed to start exchange session');
          setLoading(false);
          return;
        }

        setCampaign(data.campaign);
        setSession(data.session);
        setLoading(false);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Network error initiating exchange');
        setLoading(false);
      }
    }

    initSession();
  }, [campaignId, returnId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-obsidian-canvas flex flex-col items-center justify-center gap-3 text-slate-900 dark:text-white">
        <RotateCw className="w-8 h-8 text-brand animate-spin" />
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
          Initializing single active session & cryptographic nonce...
        </span>
      </div>
    );
  }

  if (errorMsg || !campaign || !session) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-obsidian-canvas flex flex-col items-center justify-center p-6 text-slate-900 dark:text-white text-center space-y-4">
        <div className="p-3 rounded-2xl bg-rose-500/15 text-semantic-crimson border border-rose-500/30">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-black text-slate-900 dark:text-white">Exchange Session Restricted</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md leading-relaxed font-medium">{errorMsg}</p>
        <button
          onClick={() => router.push('/app/watch')}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Exchange Queue</span>
        </button>
      </div>
    );
  }

  return <ViewerStage campaign={campaign} initialSession={session} />;
}

export default function ViewerPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-obsidian-canvas flex items-center justify-center text-slate-800 dark:text-white text-xs font-bold">
          Loading viewer stage...
        </div>
      }
    >
      <ViewerContent />
    </Suspense>
  );
}
