'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Campaign, ExchangeSession } from '@/lib/types';
import { PLATFORM_INFO } from '@/lib/constants';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { EngagementLockRing } from './EngagementLockRing';
import { ReportModal } from './ReportModal';
import { ThemeToggle } from '../ui/ThemeToggle';
import confetti from 'canvas-confetti';
import {
  Globe,
  Youtube,
  Instagram,
  Video,
  Clock,
  Coins,
  AlertTriangle,
  Lock,
  Unlock,
  CheckCircle2,
  ExternalLink,
  ChevronLeft,
  ShieldCheck,
  Pause,
  Play,
  RotateCw,
  Sparkles,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Search,
  Mic,
  User,
  MoreVertical,
  Check,
  MessageSquare,
} from 'lucide-react';

interface ViewerStageProps {
  campaign: Campaign;
  initialSession: ExchangeSession;
}

type Stage = 'STAGE_1_WATCHING' | 'STAGE_2_ENGAGE_UNLOCKED' | 'STAGE_3_VERIFIED_PAYOUT';

interface YouTubeMeta {
  title: string;
  authorName: string;
  authorUrl: string;
  thumbnailUrl: string;
}

export function ViewerStage({ campaign, initialSession }: ViewerStageProps) {
  const router = useRouter();
  const { user, wallet, refreshUser } = useAuth();
  const { success, error: toastError, info } = useToast();

  const [session, setSession] = useState<ExchangeSession>(initialSession);
  const [accumulatedSec, setAccumulatedSec] = useState(initialSession.accumulated_active_sec || 0);
  const [stage, setStage] = useState<Stage>('STAGE_1_WATCHING');
  const [isTabFocused, setIsTabFocused] = useState(true);
  const [embedSrc, setEmbedSrc] = useState<string>(campaign.target_url);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [completing, setCompleting] = useState(false);

  // 1:1 Post-Completion Return Site URL Submission State
  const isReciprocalReturnVisit = campaign.id.startsWith('ret_');
  const requiresReciprocalUrlBox =
    campaign.mode === 'reciprocal_1to1' && !isReciprocalReturnVisit;
  const [returnSiteUrl, setReturnSiteUrl] = useState<string>(user?.website_url || '');
  const [submittingReturnUrl, setSubmittingReturnUrl] = useState(false);
  const [returnUrlSubmitted, setReturnUrlSubmitted] = useState(false);
  const [returnUrlError, setReturnUrlError] = useState<string | null>(null);

  useEffect(() => {
    if (!returnSiteUrl && user?.website_url) {
      setReturnSiteUrl(user.website_url);
    }
  }, [user?.website_url, returnSiteUrl]);

  const handleSubmitReciprocalUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setReturnUrlError(null);
    if (!returnSiteUrl.trim()) {
      setReturnUrlError('Please enter a URL belonging to your registered website.');
      return;
    }

    setSubmittingReturnUrl(true);
    try {
      const res = await fetch('/api/exchange/reciprocal-return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: campaign.id,
          sessionId: session.id,
          submittedUrl: returnSiteUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReturnUrlError(data.error || 'Could not submit your URL.');
        setSubmittingReturnUrl(false);
        return;
      }

      setReturnUrlSubmitted(true);
      success('1:1 Link Submitted!', 'The campaign owner has been notified with your site URL.');
    } catch {
      setReturnUrlError('Network error submitting your 1:1 URL. Please retry.');
    } finally {
      setSubmittingReturnUrl(false);
    }
  };

  // YouTube-specific state
  const [isYouTube, setIsYouTube] = useState(false);
  const [ytVideoId, setYtVideoId] = useState<string>('');
  const [ytWatchUrl, setYtWatchUrl] = useState<string>(campaign.target_url);
  const [ytSubscribeUrl, setYtSubscribeUrl] = useState<string>(campaign.target_url);
  const [ytMeta, setYtMeta] = useState<YouTubeMeta | null>(null);
  const [hasSubscribed, setHasSubscribed] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [hasDisliked, setHasDisliked] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [descExpanded, setDescExpanded] = useState(false);
  const [recommendedCampaigns, setRecommendedCampaigns] = useState<Campaign[]>([]);

  // Synchronized Monitored Window (for Real Google Ads on Monetized Sites)
  const [isMonetizedSite, setIsMonetizedSite] = useState(false);
  const [trackedWindowActive, setTrackedWindowActive] = useState(false);
  const trackedWindowRef = useRef<Window | null>(null);

  const requiredDuration = campaign.required_duration_sec;
  const remainingSec = Math.max(0, requiredDuration - accumulatedSec);
  const progressPercent = Math.min(100, (accumulatedSec / requiredDuration) * 100);

  const serverAccumulatedRef = useRef<number>(initialSession.accumulated_active_sec || 0);
  const unsyncedSecRef = useRef<number>(0);
  const stageRef = useRef<Stage>(stage);
  const completingRef = useRef<boolean>(false);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  const checkWindowFocused = useCallback(() => {
    if (typeof document === 'undefined') return true;
    // Pause immediately when tab switched or browser window minimized
    if (document.hidden || document.visibilityState === 'hidden') {
      return false;
    }
    // Keep active if user explicitly opened our companion target window
    if (trackedWindowRef.current && !trackedWindowRef.current.closed) {
      return true;
    }
    // Pause immediately when user switches to another OS window or another browser window
    if (typeof document.hasFocus === 'function' && !document.hasFocus()) {
      return false;
    }
    return true;
  }, []);

  // 1. Determine best embed URL, extract YouTube IDs, fetch metadata & queue
  useEffect(() => {
    async function determineEmbed() {
      try {
        const res = await fetch(`/api/exchange/frame-check?url=${encodeURIComponent(campaign.target_url)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.type === 'youtube') {
            setIsYouTube(true);
            setYtVideoId(data.videoId || '');
            setYtWatchUrl(data.watchUrl || campaign.target_url);
            setYtSubscribeUrl(data.subscribeUrl || campaign.target_url);
            setEmbedSrc(data.embedUrl);
            if (data.meta) {
              setYtMeta(data.meta);
            }
            return;
          }

          if (data.isMonetized) {
            setIsMonetizedSite(true);
          }

          if (data.embedUrl) {
            setEmbedSrc(data.embedUrl);
            return;
          }
        }
        setEmbedSrc(campaign.target_url);
      } catch {
        setEmbedSrc(campaign.target_url);
      }
    }

    async function loadRecommended() {
      try {
        const res = await fetch('/api/campaigns?platform=youtube');
        if (res.ok) {
          const data = await res.json();
          if (data.campaigns) {
            setRecommendedCampaigns(
              data.campaigns.filter((c: Campaign) => c.id !== campaign.id)
            );
          }
        }
      } catch {
        // silent
      }
    }

    determineEmbed();
    loadRecommended();
  }, [campaign.id, campaign.target_url]);

  // 2. Active Tab, Minimize & Switch-Window Focus Guard (Freezes countdown whenever hidden or unfocused)
  useEffect(() => {
    const syncFocus = () => {
      setIsTabFocused(checkWindowFocused());
    };

    syncFocus();
    document.addEventListener('visibilitychange', syncFocus);
    window.addEventListener('focus', syncFocus);
    window.addEventListener('blur', syncFocus);

    const pollFocus = setInterval(() => {
      if (trackedWindowActive && trackedWindowRef.current && trackedWindowRef.current.closed) {
        setTrackedWindowActive(false);
        trackedWindowRef.current = null;
      }
      syncFocus();
    }, 500);

    return () => {
      document.removeEventListener('visibilitychange', syncFocus);
      window.removeEventListener('focus', syncFocus);
      window.removeEventListener('blur', syncFocus);
      clearInterval(pollFocus);
    };
  }, [trackedWindowActive, checkWindowFocused]);

  // Helper: sync pending active seconds with server
  const flushHeartbeat = useCallback(
    async (minDelta = 0) => {
      const toSend = Math.max(minDelta, unsyncedSecRef.current);
      if (toSend <= 0) return serverAccumulatedRef.current;

      const delta = Math.min(10, Math.max(1, Math.round(toSend)));
      unsyncedSecRef.current = Math.max(0, unsyncedSecRef.current - delta);

      const res = await fetch('/api/exchange/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          deltaSec: delta,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (typeof data.accumulatedSec === 'number') {
          serverAccumulatedRef.current = data.accumulatedSec;
        }
        return serverAccumulatedRef.current;
      }
      return serverAccumulatedRef.current;
    },
    [session.id]
  );

  // 3. Complete Session & Payout (flushes remaining dwell seconds first so timer never desyncs)
  const handleFinalizeCompletion = useCallback(async () => {
    if (completingRef.current) return;
    completingRef.current = true;
    setCompleting(true);

    try {
      // Flush any unsynced active seconds before finalizing
      const needed = Math.max(0, requiredDuration - serverAccumulatedRef.current);
      if (unsyncedSecRef.current > 0 || needed > 0) {
        await flushHeartbeat(Math.min(10, needed));
      }

      const attemptComplete = async () => {
        const res = await fetch('/api/exchange/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: session.id,
            sessionNonce: session.session_nonce,
          }),
        });
        const data = await res.json();
        return { ok: res.ok, data };
      };

      let result = await attemptComplete();

      // If server clock or heartbeat was 1-3s shy, wait briefly while focused, flush catch-up heartbeat, and retry once
      if (!result.ok && typeof result.data?.error === 'string' && (result.data.error.includes('Dwell-time requirement') || result.data.error.includes('too fast'))) {
        await new Promise((r) => setTimeout(r, 1500));
        await flushHeartbeat(Math.max(1, requiredDuration - serverAccumulatedRef.current));
        result = await attemptComplete();
      }

      if (!result.ok) {
        toastError('Verification Pending', result.data?.error || 'Could not complete dwell verification yet. Tap Verify & Claim to retry.');
        completingRef.current = false;
        setCompleting(false);
        return;
      }

      setStage('STAGE_3_VERIFIED_PAYOUT');
      completingRef.current = false;
      setCompleting(false);

      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366F1', '#10B981', '#F59E0B', '#EF4444'],
      });

      success('Verified View Completed!', result.data.message);
      await refreshUser();
    } catch {
      toastError('Network Error', 'Failed to submit verification. Tap Verify & Claim to retry.');
      completingRef.current = false;
      setCompleting(false);
    }
  }, [requiredDuration, flushHeartbeat, session.id, session.session_nonce, toastError, success, refreshUser]);

  // 4. Local 1s Dwell Tick (Freezes immediately when minimized, hidden, or window switched)
  useEffect(() => {
    if (stage === 'STAGE_3_VERIFIED_PAYOUT') return;

    const interval = setInterval(() => {
      if (!checkWindowFocused()) {
        setIsTabFocused(false);
        return;
      }
      setIsTabFocused(true);
      unsyncedSecRef.current += 1;

      setAccumulatedSec((prev) => {
        const next = Math.min(requiredDuration, prev + 1);
        if (next >= requiredDuration && stageRef.current === 'STAGE_1_WATCHING') {
          setStage('STAGE_2_ENGAGE_UNLOCKED');
          if (campaign.action_type === 'view') {
            handleFinalizeCompletion();
          }
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [checkWindowFocused, requiredDuration, stage, campaign.action_type, handleFinalizeCompletion]);

  // 5. Server Heartbeat Verification every 3 seconds
  useEffect(() => {
    if (stage === 'STAGE_3_VERIFIED_PAYOUT') return;

    const heartbeatInterval = setInterval(async () => {
      if (!checkWindowFocused()) return;
      try {
        await flushHeartbeat();
      } catch (err) {
        console.warn('Heartbeat error:', err);
      }
    }, 3000);

    return () => clearInterval(heartbeatInterval);
  }, [checkWindowFocused, flushHeartbeat, stage]);

  // 6. Launch Synchronized Real Monetized Window (Shows 100% Google Ads)
  const handleLaunchMonetizedWindow = () => {
    try {
      const win = window.open(
        campaign.target_url,
        'trafiloop_monetized_window',
        'width=1280,height=850,menubar=no,toolbar=no,location=yes,status=yes'
      );
      if (win) {
        trackedWindowRef.current = win;
        setTrackedWindowActive(true);
        info(
          'Monetized Window Active!',
          'Real Google Ads & impressions are active in your companion window. Keep both active for 30s to claim credits.'
        );
      } else {
        toastError('Popup Blocked', 'Please allow popups to open the real Google Ads monetized window.');
      }
    } catch {
      toastError('Error', 'Could not open companion window.');
    }
  };

  // 7. Handle YouTube Subscribe Action (Opens authentic channel with ?sub_confirmation=1)
  const handleYouTubeSubscribe = () => {
    setHasSubscribed(true);
    window.open(ytSubscribeUrl, '_blank');
    if (stage === 'STAGE_2_ENGAGE_UNLOCKED') {
      handleFinalizeCompletion();
    } else {
      info('Subscription Opened', 'Complete your subscription on YouTube while the dwell timer finishes.');
    }
  };

  // 8. Handle YouTube Like Action
  const handleYouTubeLike = () => {
    setHasLiked(!hasLiked);
    if (!hasLiked) {
      setHasDisliked(false);
      window.open(ytWatchUrl, '_blank');
      if (stage === 'STAGE_2_ENGAGE_UNLOCKED') {
        handleFinalizeCompletion();
      }
    }
  };

  const handleYouTubeDislike = () => {
    setHasDisliked(!hasDisliked);
    if (!hasDisliked) setHasLiked(false);
  };

  // 9. Toggle Unmute for YouTube Player
  const handleToggleUnmute = () => {
    if (isMuted && ytVideoId) {
      setIsMuted(false);
      setEmbedSrc(
        `https://www.youtube.com/embed/${ytVideoId}?autoplay=1&mute=0&enablejsapi=1&playsinline=1&rel=0`
      );
    } else if (!isMuted && ytVideoId) {
      setIsMuted(true);
      setEmbedSrc(
        `https://www.youtube.com/embed/${ytVideoId}?autoplay=1&mute=1&enablejsapi=1&playsinline=1&rel=0`
      );
    }
  };

  const platform = PLATFORM_INFO[campaign.platform] || PLATFORM_INFO.website;
  const videoTitle = ytMeta?.title || campaign.title;
  const channelName = ytMeta?.authorName || campaign.creator_username;

  return (
    <div className="fixed inset-0 h-dvh z-50 flex flex-col bg-slate-100 dark:bg-obsidian-canvas text-slate-900 dark:text-white overflow-hidden transition-colors">
      {/* ==================================================================== */}
      {/* 1. TOP TRAFILOOP DWELL HUD */}
      {/* ==================================================================== */}
      <header className="shrink-0 px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4 relative z-30 bg-white/95 dark:bg-obsidian-card/95 border-b border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md">
        {/* Left: Exit button & Destination Info */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => router.push('/app/watch')}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all shrink-0 touch-manipulation"
            title="Exit viewer"
            aria-label="Exit viewer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Platform Channel Badge */}
          <span
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0"
            style={{
              backgroundColor: platform.badgeBg,
              color: platform.badgeColor,
              borderColor: platform.badgeBorder,
            }}
          >
            {campaign.platform === 'youtube' && <Youtube className="w-3.5 h-3.5 text-rose-500" />}
            {campaign.platform === 'instagram' && <Instagram className="w-3.5 h-3.5 text-pink-500" />}
            {campaign.platform === 'tiktok' && <Video className="w-3.5 h-3.5 text-teal-400" />}
            {campaign.platform === 'website' && <Globe className="w-3.5 h-3.5 text-sky-500" />}
            <span>{platform.name}</span>
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
              {campaign.title}
            </h2>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
              <span className="truncate max-w-[120px] sm:max-w-[260px] font-mono font-medium">
                {campaign.target_url}
              </span>
              <span className="hidden sm:flex text-emerald-700 dark:text-emerald-400 font-bold items-center gap-1 shrink-0">
                <ShieldCheck className="w-3 h-3 text-emerald-600" /> Focus Locked
              </span>
            </div>
          </div>
        </div>

        {/* Center / Right: Live Dwell Timer & State Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Synchronized Monetized Window Button (for Websites) */}
          {campaign.platform === 'website' && (
            <button
              type="button"
              onClick={handleLaunchMonetizedWindow}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                trackedWindowActive
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-indigo-50 dark:bg-brand/10 hover:bg-brand hover:text-white text-brand border border-indigo-200 dark:border-brand/30 shadow-xs'
              }`}
              title="Open the real site in a top-level window so all Google Ads and monetization scripts display 100% authentically"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{trackedWindowActive ? 'Real Ads Window Active' : 'Launch Real Google Ads Window'}</span>
            </button>
          )}

          {/* Open on YouTube.com Button (for YouTube) */}
          {isYouTube && (
            <a
              href={ytWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 transition-all shadow-xs"
              title="Open authentic video page on YouTube.com"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open on YouTube.com</span>
            </a>
          )}

          {/* Live countdown timer badge */}
          <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm">
            <Clock
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                isTabFocused ? 'text-emerald-600 dark:text-emerald-400 animate-pulse' : 'text-amber-500'
              }`}
            />
            <div className="flex items-baseline gap-0.5 sm:gap-1">
              <span className="tabular-nums font-mono font-black text-xs sm:text-base text-slate-900 dark:text-white">
                {remainingSec}s
              </span>
              <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 font-mono font-semibold">
                / {requiredDuration}s
              </span>
            </div>
          </div>

          {/* Action gate state */}
          {stage === 'STAGE_1_WATCHING' && (
            <div className="hidden xs:flex sm:flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/25 text-amber-800 dark:text-amber-300 text-[11px] sm:text-xs font-extrabold">
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="hidden sm:inline">Dwell Restricting</span>
              <span className="tabular-nums font-mono">{Math.round(progressPercent)}%</span>
            </div>
          )}

          {stage === 'STAGE_2_ENGAGE_UNLOCKED' && (
            <button
              type="button"
              onClick={() => handleFinalizeCompletion()}
              disabled={completing}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5 touch-manipulation"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>
                {completing
                  ? 'Verifying...'
                  : campaign.action_type === 'watch_like'
                  ? 'Confirm Like'
                  : campaign.action_type === 'watch_subscribe'
                  ? 'Confirm Sub'
                  : 'Verify & Claim'}
              </span>
            </button>
          )}

          {stage === 'STAGE_3_VERIFIED_PAYOUT' && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-black">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                {campaign.mode === 'credit_paid'
                  ? `+${campaign.cost_per_action} Credits Claimed`
                  : '1:1 Slot Verified'}
              </span>
            </div>
          )}

          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {/* Report Scam */}
          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="p-2 rounded-xl text-slate-500 hover:text-semantic-crimson hover:bg-slate-100 dark:hover:bg-white/5 transition-all touch-manipulation shrink-0"
            title="Report scam or broken URL"
            aria-label="Report campaign"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
        </div>

        {/* Linear progress bar across the bottom of the HUD */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand to-emerald-500 transition-all duration-300 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* ==================================================================== */}
      {/* 2. FOCUS LOSS WARNING BANNER (Freezes Timer) */}
      {/* ==================================================================== */}
      {!isTabFocused && stage !== 'STAGE_3_VERIFIED_PAYOUT' && (
        <div className="shrink-0 bg-amber-500 text-slate-950 px-3 sm:px-4 py-2 flex items-center justify-center gap-2 text-[11px] sm:text-xs font-black tracking-wide z-40 shadow-md text-center">
          <Pause className="w-4 h-4 fill-current animate-pulse shrink-0" />
          <span>Timer Paused — Do not minimize or switch windows until dwell verification finishes.</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. MAIN VIEWER STAGE */}
      {/* ==================================================================== */}
      <main className="flex-1 min-h-0 relative w-full bg-white dark:bg-[#0f0f0f] text-slate-900 dark:text-white flex flex-col overflow-hidden">
        {/* ================================================================== */}
        {/* CASE A: YOUTUBE FULL WATCH PAGE REPLICA (Matches User Screenshots) */}
        {/* ================================================================== */}
        {isYouTube ? (
          <div className="flex-1 min-h-0 overflow-y-auto w-full bg-white dark:bg-[#0f0f0f]">
            {/* YouTube Simulated Top Navigation Bar */}
            <div className="sticky top-0 z-20 w-full px-4 sm:px-6 py-2.5 bg-white/95 dark:bg-[#0f0f0f]/95 border-b border-slate-200 dark:border-white/10 backdrop-blur-md flex items-center justify-between gap-4">
              {/* Brand Logo */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-7 h-5 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-xs">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
                <span className="font-extrabold text-lg tracking-tighter text-slate-900 dark:text-white">
                  YouTube<span className="text-[10px] text-slate-500 font-semibold ml-1">PK</span>
                </span>
              </div>

              {/* Centered Search Bar */}
              <div className="flex-1 max-w-xl mx-auto hidden sm:flex items-center gap-2">
                <div className="flex-1 flex items-center border border-slate-300 dark:border-white/20 rounded-full overflow-hidden bg-white dark:bg-[#121212] shadow-inner">
                  <input
                    type="text"
                    defaultValue={videoTitle}
                    readOnly
                    className="w-full px-4 py-1.5 text-xs text-slate-900 dark:text-white bg-transparent outline-none truncate"
                  />
                  <button className="px-5 py-2 bg-slate-100 dark:bg-white/10 border-l border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15">
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button className="p-2 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200">
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              {/* Right Profile Icon */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
            </div>

            {/* YouTube Watch Content Grid (Main Watch Column + Up Next Sidebar) */}
            <div className="max-w-[1500px] mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* LEFT COLUMN: Video Player, Title, Channel Row & Description (8 of 12 cols) */}
              <div className="lg:col-span-8 space-y-4">
                {/* 16:9 Video Player Container with Autoplay */}
                <div className="w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden bg-black shadow-2xl relative border border-slate-200 dark:border-white/10">
                  <iframe
                    src={embedSrc}
                    title={videoTitle}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />

                  {/* Sound Unmute / Mute Toggle Pill */}
                  <button
                    onClick={handleToggleUnmute}
                    className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-black/80 hover:bg-black text-white text-[11px] font-bold backdrop-blur-md border border-white/20 flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                        <span>Autoplaying Muted • Click to Unmute</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Sound Active</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Video Title */}
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {videoTitle}
                </h1>

                {/* Channel & Actions Row (Replicating Screenshot Layout) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
                  {/* Channel Info & Black Pill Subscribe Button */}
                  <div className="flex items-center gap-3">
                    <img
                      src={ytMeta?.thumbnailUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                      alt={channelName}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-white/10 shrink-0"
                    />
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {channelName}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 fill-slate-500 text-white dark:text-black shrink-0" />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                        4.56M subscribers
                      </span>
                    </div>

                    {/* THE REAL YOUTUBE SUBSCRIBE BUTTON (Matches Screenshot) */}
                    <button
                      onClick={handleYouTubeSubscribe}
                      className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 shrink-0 shadow-sm active:scale-95 ${
                        hasSubscribed
                          ? 'bg-emerald-600 text-white'
                          : stage === 'STAGE_2_ENGAGE_UNLOCKED' && campaign.action_type.includes('subscribe')
                          ? 'bg-black dark:bg-white text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 ring-4 ring-emerald-500 animate-pulse'
                          : 'bg-black dark:bg-white text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200'
                      }`}
                    >
                      {hasSubscribed ? (
                        <>
                          <Check className="w-4 h-4 text-white" />
                          <span>Subscribed</span>
                        </>
                      ) : (
                        <span>Subscribe</span>
                      )}
                    </button>
                  </div>

                  {/* Action Buttons: Like / Dislike / Share / YouTube link */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Like & Dislike Pill Group */}
                    <div className="flex items-center rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold overflow-hidden shadow-xs">
                      <button
                        onClick={handleYouTubeLike}
                        className={`px-3.5 py-2 flex items-center gap-1.5 transition-colors ${
                          hasLiked
                            ? 'text-brand font-black bg-indigo-50 dark:bg-brand/20'
                            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15'
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${hasLiked ? 'fill-current' : ''}`} />
                        <span>{hasLiked ? '19.1M' : '19M'}</span>
                      </button>
                      <div className="w-px h-4 bg-slate-300 dark:bg-white/20" />
                      <button
                        onClick={handleYouTubeDislike}
                        className={`px-3 py-2 transition-colors ${
                          hasDisliked
                            ? 'text-rose-500 bg-rose-50 dark:bg-rose-500/20'
                            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15'
                        }`}
                      >
                        <ThumbsDown className={`w-3.5 h-3.5 ${hasDisliked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Share Button */}
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(ytWatchUrl);
                        success('Link Copied', 'Video URL copied to clipboard.');
                      }}
                      className="px-3.5 py-2 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>

                    {/* Direct YouTube.com Watch Link */}
                    <a
                      href={ytWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors flex items-center gap-1.5 shadow-xs"
                      title="Open on YouTube.com"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Open YouTube</span>
                    </a>
                  </div>
                </div>

                {/* Description Card (Matches YouTube Screenshot) */}
                <div
                  onClick={() => setDescExpanded(!descExpanded)}
                  className="rounded-2xl bg-slate-100 dark:bg-white/5 p-3.5 text-xs text-slate-800 dark:text-slate-200 space-y-1.5 cursor-pointer hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors shadow-xs"
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>1.8B views</span>
                    <span>•</span>
                    <span>17 years ago</span>
                    <span>•</span>
                    <span className="text-brand font-semibold">#OfficialVideo</span>
                    <span className="text-brand font-semibold">#RickAstley</span>
                  </div>
                  <p className={`text-slate-700 dark:text-slate-300 leading-relaxed ${descExpanded ? '' : 'line-clamp-2'}`}>
                    The official video for &quot;Never Gonna Give You Up&quot; by Rick Astley. Restored in 4K resolution. Verified high-retention creator stream on TrafiLoop.org.
                  </p>
                  <span className="font-bold text-slate-500 block pt-0.5">
                    {descExpanded ? 'Show less' : '...more'}
                  </span>
                </div>

                {/* Comments Teaser Box (Matches Mobile Screenshot) */}
                <div className="rounded-2xl bg-slate-100 dark:bg-white/5 p-3.5 text-xs space-y-2 border border-slate-200/60 dark:border-white/5">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span>Comments</span>
                    <span className="text-slate-500 font-semibold text-[11px]">2.4M</span>
                  </div>
                  <div className="flex items-start gap-2.5 pt-1">
                    <div className="w-6 h-6 rounded-full bg-amber-500 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                      R
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      I Rick rolled my entire French class because we had to study a music video in France...
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Up Next / Recommended Videos Queue (4 of 12 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Up Next in YouTube Queue
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/30">
                    +25 Coins / View
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Recommended items */}
                  {recommendedCampaigns.length > 0 ? (
                    recommendedCampaigns.slice(0, 4).map((rec) => (
                      <div
                        key={rec.id}
                        onClick={() => router.push(`/app/viewer?campaignId=${rec.id}`)}
                        className="group flex items-start gap-3 p-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <div className="relative w-36 aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-white/10 shrink-0">
                          <img
                            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80"
                            alt={rec.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] font-mono px-1 py-0.5 rounded font-bold">
                            {rec.required_duration_sec}s
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-brand transition-colors">
                            {rec.title}
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block pt-1 truncate">
                            @{rec.creator_username}
                          </span>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                            +{rec.cost_per_action} Credits
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 text-center text-xs text-slate-500 font-medium">
                      No other active YouTube campaigns in queue.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* CASE B: WEBSITE TRAFFIC STAGE (Mobile-Safe Scroll + Docked Bar) */
          /* ================================================================ */
          <div className="relative flex-1 min-h-0 w-full overflow-hidden">
            {/* Monetized Ads Notification Pill */}
            {isMonetizedSite && !trackedWindowActive && (
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-[94%] sm:w-auto max-w-md px-3 sm:px-4 py-2 rounded-2xl bg-white/95 dark:bg-obsidian-card/95 border border-emerald-500/30 shadow-xl backdrop-blur-md flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-medium">
                  <strong>Monetized Site:</strong> Ads load on top-level visits.
                </span>
                <button
                  type="button"
                  onClick={handleLaunchMonetizedWindow}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-1 touch-manipulation"
                >
                  <span>Open Top-Level</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* The Live Embedded Site */}
            <iframe
              src={embedSrc}
              title={campaign.title}
              className="w-full h-full border-0 block bg-white"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="no-referrer-when-downgrade"
              onError={() => {
                if (!embedSrc.includes('/api/exchange/proxy')) {
                  setEmbedSrc(`/api/exchange/proxy?url=${encodeURIComponent(campaign.target_url)}`);
                }
              }}
            />
          </div>
        )}

        {/* ==================================================================== */}
        {/* 4. DWELL RESTRICTION BAR (Docked below iframe on mobile; floating on desktop) */}
        {/* ==================================================================== */}
        <div className="shrink-0 z-30 border-t sm:border-t-0 border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card sm:bg-transparent sm:dark:bg-transparent sm:fixed sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 sm:pointer-events-none sm:max-w-lg sm:w-auto">
          <div className="sm:pointer-events-auto sm:rounded-3xl bg-white/95 dark:bg-obsidian-card/95 sm:border-2 border-slate-200 dark:border-white/15 px-3 py-2.5 sm:p-5 sm:shadow-2xl backdrop-blur-xl flex flex-row items-center gap-3 sm:gap-4 transition-all">
            {/* Circular Progress Ring Animation */}
            <div className="shrink-0 flex items-center justify-center">
              <div className="sm:hidden">
                <EngagementLockRing
                  progress={progressPercent}
                  size={44}
                  strokeWidth={4}
                  locked={remainingSec > 0}
                />
              </div>
              <div className="hidden sm:block">
                <EngagementLockRing
                  progress={progressPercent}
                  size={64}
                  strokeWidth={6}
                  locked={remainingSec > 0}
                />
              </div>
            </div>

            {/* Dwell Status Details */}
            <div className="flex-1 text-left space-y-0.5 sm:space-y-1 min-w-0 sm:min-w-[200px]">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                  {remainingSec > 0 ? 'Dwell Verification Active' : 'Target Stay Verified!'}
                </span>
                {remainingSec > 0 ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
              </div>

              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-mono font-medium truncate">
                {remainingSec > 0 ? (
                  <>
                    <strong className="text-brand font-black text-xs sm:text-sm">{remainingSec}s</strong> left of{' '}
                    <span className="font-bold">{requiredDuration}s</span>
                  </>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-400 font-black">
                    {campaign.mode === 'credit_paid'
                      ? `+${campaign.cost_per_action} Credits Released`
                      : '1:1 Reciprocal Confirmed'}
                  </span>
                )}
              </p>

              <div className="hidden sm:flex items-center gap-3 pt-1">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> Real View Anti-Bounce
                </span>
                <a
                  href={campaign.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-brand hover:underline inline-flex items-center gap-0.5 font-bold"
                >
                  <span>Open Target</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>

            {/* Completion Next Action Button OR Mobile Open Target Button */}
            {stage === 'STAGE_3_VERIFIED_PAYOUT' ? (
              <button
                type="button"
                onClick={() =>
                  router.push(
                    campaign.mode === 'reciprocal_1to1' ? '/app/views-for-views' : '/app/watch'
                  )
                }
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/25 transition-all flex items-center justify-center gap-1.5 shrink-0 touch-manipulation"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Next</span>
                <span className="hidden sm:inline">Campaign</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunchMonetizedWindow}
                className="sm:hidden px-3 py-2 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 shrink-0 flex items-center gap-1 touch-manipulation"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Open</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* ==================================================================== */}
      {/* 4B. 1:1 POST-WATCH URL SUBMISSION MODAL */}
      {/* ==================================================================== */}
      {stage === 'STAGE_3_VERIFIED_PAYOUT' && requiresReciprocalUrlBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-obsidian-card border border-slate-200 dark:border-obsidian-border p-6 sm:p-7 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {returnUrlSubmitted ? '1:1 Return Site Sent!' : 'Submit Your Website URL (1:1 Loop)'}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {returnUrlSubmitted
                    ? 'The campaign owner received a notification with your site link.'
                    : 'Enter your registered site URL so the owner visits you back.'}
                </p>
              </div>
            </div>

            {returnUrlSubmitted ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                  Submitted cleanly: <span className="font-mono font-bold break-all">{returnSiteUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/app/views-for-views')}
                  className="w-full py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/25 transition-all"
                >
                  Back to 1:1 Reciprocal Queue &rarr;
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReciprocalUrl} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Your Registered Website URL
                  </label>
                  <input
                    type="text"
                    inputMode="url"
                    required
                    value={returnSiteUrl}
                    onChange={(e) => {
                      setReturnSiteUrl(e.target.value);
                      if (returnUrlError) setReturnUrlError(null);
                    }}
                    placeholder="Enter link from your registered website"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand"
                  />
                  {user?.website_domain && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Registered site: <strong className="font-mono text-slate-900 dark:text-white">{user.website_domain}</strong> (any path or full URL format accepted for this domain).
                    </p>
                  )}
                </div>

                {returnUrlError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs font-bold text-rose-700 dark:text-rose-300">
                    {returnUrlError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingReturnUrl}
                  className="w-full py-3 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover disabled:opacity-60 text-white shadow-lg shadow-brand/25 transition-all flex items-center justify-center gap-2"
                >
                  {submittingReturnUrl ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Registered Domain...</span>
                    </>
                  ) : (
                    <span>Send My Site URL for 1:1 Return Visit</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. FRAUD REPORT MODAL */}
      {/* ==================================================================== */}
      <ReportModal
        campaign={campaign}
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onReportSubmitted={() => {
          router.push('/app/watch');
        }}
      />
    </div>
  );
}
