'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Pause, 
  Play, 
  ShieldAlert, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  ExternalLink, 
  X, 
  AlertTriangle, 
  Heart, 
  UserPlus, 
  Eye, 
  ShieldCheck, 
  Coins 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { ReportModal } from './report-modal';

export function ViewerModal() {
  const { 
    activeSession, 
    recordHeartbeat, 
    completeExchangeSession, 
    cancelActiveSession, 
    socialAccounts, 
    currentUser 
  } = useApp();

  const [secondsRemaining, setSecondsRemaining] = useState<number>(30);
  const [totalRequired, setTotalRequired] = useState<number>(30);
  const [isTabFocused, setIsTabFocused] = useState<boolean>(true);
  const [stage, setStage] = useState<'STAGE_1_WATCHING' | 'STAGE_2_ENGAGE_UNLOCKED' | 'STAGE_3_VERIFIED_PAYOUT'>('STAGE_1_WATCHING');
  const [payoutResult, setPayoutResult] = useState<{ coinsEarned: number } | null>(null);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const heartbeatTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const accumulatedRef = useRef<number>(0);

  // Initialize session state
  useEffect(() => {
    if (!activeSession || !activeSession.campaign) return;
    const req = activeSession.campaign.required_duration_sec;
    setTotalRequired(req);
    setSecondsRemaining(req);
    accumulatedRef.current = 0;
    setStage(activeSession.campaign.action_type === 'view' ? 'STAGE_1_WATCHING' : 'STAGE_1_WATCHING');
    setIsTabFocused(true);
    setPayoutResult(null);
    setErrorMessage(null);
  }, [activeSession]);

  // Tab Focus & Visibility API listeners (Anti-Bounce Instant Freeze)
  useEffect(() => {
    if (!activeSession) return;

    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      setIsTabFocused(isVisible);
    };

    const handleBlur = () => setIsTabFocused(false);
    const handleFocus = () => setIsTabFocused(true);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [activeSession]);

  // Heartbeat loop every 5 seconds (Server validation of active dwell)
  useEffect(() => {
    if (!activeSession || stage === 'STAGE_3_VERIFIED_PAYOUT') return;

    heartbeatTimerRef.current = setInterval(() => {
      if (isTabFocused && activeSession) {
        // Send signed heartbeat with single-use nonce
        const res = recordHeartbeat(activeSession.id, activeSession.session_nonce, 5);
        if (res.watchUnlocked && stage === 'STAGE_1_WATCHING') {
          if (activeSession.campaign?.action_type === 'view') {
            // Instant transition for simple view actions
            handleCompleteAction();
          } else {
            // Unlock action gating
            setStage('STAGE_2_ENGAGE_UNLOCKED');
          }
        }
      }
    }, 5000);

    return () => {
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
    };
  }, [activeSession, isTabFocused, stage, recordHeartbeat]);

  // Local 1-second countdown timer (strictly frozen when tab is blurred)
  useEffect(() => {
    if (!activeSession || !isTabFocused || stage === 'STAGE_3_VERIFIED_PAYOUT') return;

    countdownTimerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          accumulatedRef.current = totalRequired;
          if (activeSession.campaign?.action_type === 'view') {
            handleCompleteAction();
          } else {
            setStage('STAGE_2_ENGAGE_UNLOCKED');
          }
          return 0;
        }
        accumulatedRef.current += 1;
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [activeSession, isTabFocused, stage, totalRequired]);

  const handleCompleteAction = useCallback(() => {
    if (!activeSession) return;
    const res = completeExchangeSession(activeSession.id, activeSession.session_nonce);
    if (res.success) {
      setStage('STAGE_3_VERIFIED_PAYOUT');
      setPayoutResult({ coinsEarned: res.coinsEarned || 0 });
      // Trigger confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          disableForReducedMotion: true,
        });
      } catch {
        // fallback
      }
    } else {
      setErrorMessage(res.error || 'Failed to verify exchange completion.');
    }
  }, [activeSession, completeExchangeSession]);

  if (!activeSession || !activeSession.campaign) return null;

  const campaign = activeSession.campaign;
  const connectedSocial = socialAccounts.find((s) => s.platform === campaign.platform);
  const progressPercent = Math.min(100, Math.round(((totalRequired - secondsRemaining) / totalRequired) * 100));

  return (
    <>
      <div className="fixed inset-0 z-50 flex flex-col bg-neutral-950 text-neutral-100">
        {/* Persistent Controlled Top HUD Bar */}
        <header className="h-16 px-4 sm:px-6 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between gap-4 shrink-0 shadow-lg">
          {/* Left: Campaign & Creator Info */}
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="px-2.5 py-1 rounded bg-neutral-800 border border-neutral-700 text-xs font-mono uppercase tracking-wider text-neutral-300">
              {campaign.platform}
            </div>
            <div className="flex flex-col truncate">
              <span className="font-bold text-sm text-neutral-100 truncate">
                {campaign.title}
              </span>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>By @{campaign.creator_username}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[11px]">
                  <ShieldCheck className="w-3 h-3 text-neutral-400" />
                  Trust: {campaign.creator_trust_score}/100
                </span>
                {connectedSocial && (
                  <>
                    <span>•</span>
                    <span className="text-[11px] text-neutral-300">
                      Viewer Handle: <strong>{connectedSocial.handle}</strong>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Center: Live Dwell-Time Countdown HUD */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-950 font-mono text-sm">
              {!isTabFocused ? (
                <div className="flex items-center gap-1.5 text-neutral-400 font-bold animate-pulse">
                  <Pause className="w-4 h-4" />
                  <span>PAUSED</span>
                </div>
              ) : secondsRemaining > 0 ? (
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-neutral-400 animate-ping" />
                  <span className="font-extrabold text-neutral-100">{secondsRemaining}s</span>
                  <span className="text-neutral-500 text-xs">remaining</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-neutral-200 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>DWELL VERIFIED</span>
                </div>
              )}
            </div>

            {/* Stage Progress Pill */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900 text-xs text-neutral-400">
              <span>Stage:</span>
              <strong className="text-neutral-200">
                {stage === 'STAGE_1_WATCHING' && '1. Dwell Watch'}
                {stage === 'STAGE_2_ENGAGE_UNLOCKED' && '2. Action Gating'}
                {stage === 'STAGE_3_VERIFIED_PAYOUT' && '3. Verified'}
              </strong>
            </div>
          </div>

          {/* Right: Actions, Report & Close */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsReportOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-xs font-medium text-neutral-400 hover:text-neutral-100 transition-colors"
              title="Report fraud, frame busting, or broken target"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report Scam</span>
            </button>

            <button
              onClick={cancelActiveSession}
              className="p-1.5 rounded-lg border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-100 transition-colors"
              title="Exit exchange session"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Linear Dwell Progress Bar */}
        <div className="w-full bg-neutral-900 h-1">
          <div
            className="h-full bg-neutral-100 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Active Tab Focus Loss Alert Overlay */}
        {!isTabFocused && stage !== 'STAGE_3_VERIFIED_PAYOUT' && (
          <div className="absolute inset-x-0 top-20 z-40 mx-auto max-w-lg p-4 rounded-xl border border-neutral-700 bg-neutral-900/95 backdrop-blur-md shadow-2xl flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-neutral-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-neutral-100">
                Tab Focus Lost — Countdown Paused
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                TrafiLoop anti-bounce protection requires active window focus. Return to this tab and keep it in view for the remaining {secondsRemaining} seconds to earn rewards.
              </p>
            </div>
          </div>
        )}

        {/* Content Viewer / Controlled Frame Area */}
        <div className="flex-1 relative bg-neutral-950 flex flex-col items-center justify-center p-4 overflow-hidden">
          {/* Simulation Preview Card for External Platform URLs */}
          <div className="w-full max-w-4xl h-full max-h-[75vh] rounded-2xl border border-neutral-800 bg-neutral-900/80 flex flex-col overflow-hidden shadow-2xl">
            {/* Browser Mock Navigation Bar */}
            <div className="h-10 px-4 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-700" />
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-neutral-950 border border-neutral-800 font-mono text-[11px] text-neutral-300 truncate max-w-md">
                <Lock className="w-3 h-3 text-neutral-500" />
                <span>{campaign.target_url}</span>
              </div>
              <a
                href={campaign.target_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neutral-100 flex items-center gap-1 transition-colors"
              >
                <span>Direct Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Embedded Live Viewer Area */}
            <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl border border-neutral-700 bg-neutral-800 flex items-center justify-center text-2xl font-bold">
                {campaign.platform === 'website' && <Eye className="w-8 h-8 text-neutral-300" />}
                {campaign.platform === 'youtube' && <Play className="w-8 h-8 text-neutral-300" />}
                {campaign.platform === 'instagram' && <Heart className="w-8 h-8 text-neutral-300" />}
                {campaign.platform === 'tiktok' && <Eye className="w-8 h-8 text-neutral-300" />}
              </div>

              <div className="max-w-md space-y-2">
                <h3 className="font-extrabold text-lg text-neutral-100">
                  {campaign.title}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Target Destination: <span className="font-mono text-neutral-200">{campaign.target_url}</span>
                </p>
                <p className="text-xs text-neutral-500">
                  Required Active Dwell Duration: <strong>{campaign.required_duration_sec} seconds</strong>
                </p>
              </div>

              {/* Sequential Action Gating Interaction Box */}
              <div className="pt-4 w-full max-w-sm">
                {stage === 'STAGE_1_WATCHING' && (
                  <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 space-y-2">
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-neutral-400">
                      <Lock className="w-4 h-4 text-neutral-500" />
                      <span>Action Locked (Dwell In Progress)</span>
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Keep this window in focus. The {campaign.action_type === 'watch_like' ? 'Like' : campaign.action_type === 'watch_subscribe' ? 'Subscribe' : 'Verification'} step will automatically unlock when timer reaches 0s.
                    </p>
                    <button
                      disabled
                      className="w-full py-2.5 rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-600 text-xs font-bold cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{campaign.action_type === 'watch_like' ? 'Locked: Like Button' : campaign.action_type === 'watch_subscribe' ? 'Locked: Subscribe/Follow' : 'Locked: Confirm View'}</span>
                    </button>
                  </div>
                )}

                {stage === 'STAGE_2_ENGAGE_UNLOCKED' && (
                  <div className="p-4 rounded-xl border border-neutral-700 bg-neutral-900 space-y-3 animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-neutral-100">
                      <Unlock className="w-4 h-4 text-neutral-300" />
                      <span>Required Watch Duration Satisfied!</span>
                    </div>
                    <p className="text-xs text-neutral-300">
                      Click below to execute the verified engagement with connected handle <strong>{connectedSocial?.handle || `@${currentUser?.username}`}</strong>.
                    </p>
                    <button
                      onClick={handleCompleteAction}
                      className="w-full py-3 rounded-lg bg-neutral-100 text-neutral-900 hover:bg-neutral-200 font-extrabold text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {campaign.action_type === 'watch_like' && <Heart className="w-4 h-4 text-neutral-900" />}
                      {campaign.action_type === 'watch_subscribe' && <UserPlus className="w-4 h-4 text-neutral-900" />}
                      {campaign.action_type === 'view' && <CheckCircle2 className="w-4 h-4 text-neutral-900" />}
                      <span>
                        {campaign.action_type === 'watch_like' && 'Click to Like & Disburse Credits'}
                        {campaign.action_type === 'watch_subscribe' && 'Click to Subscribe & Disburse Credits'}
                        {campaign.action_type === 'view' && 'Claim Verified Delivery'}
                      </span>
                    </button>
                  </div>
                )}

                {stage === 'STAGE_3_VERIFIED_PAYOUT' && (
                  <div className="p-6 rounded-xl border border-neutral-700 bg-neutral-900 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                    <div className="w-12 h-12 mx-auto rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-neutral-100" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-base text-neutral-100">
                        Exchange Verified Successfully!
                      </h4>
                      {payoutResult && payoutResult.coinsEarned > 0 ? (
                        <p className="text-xs text-neutral-300 flex items-center justify-center gap-1.5 font-semibold">
                          <Coins className="w-4 h-4" />
                          <span>+{payoutResult.coinsEarned} Credits Added to Wallet</span>
                        </p>
                      ) : (
                        <p className="text-xs text-neutral-400">
                          1:1 Reciprocal Loop Updated: +1 Delivery credit credited to your active listing.
                        </p>
                      )}
                    </div>
                    <button
                      onClick={cancelActiveSession}
                      className="w-full py-2.5 rounded-lg bg-neutral-100 text-neutral-900 font-bold text-xs hover:bg-neutral-200 transition-colors"
                    >
                      Done / Browse More Campaigns
                    </button>
                  </div>
                )}

                {errorMessage && (
                  <div className="mt-2 p-2 rounded bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
                    {errorMessage}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fraud Reporting Modal Drawer */}
      {isReportOpen && (
        <ReportModal
          campaignId={campaign.id}
          campaignTitle={campaign.title}
          onClose={() => setIsReportOpen(false)}
        />
      )}
    </>
  );
}
