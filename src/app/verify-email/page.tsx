'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { AuthHeader } from '@/components/ui/AuthHeader';
import confetti from 'canvas-confetti';
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Gift,
  ArrowRight,
  ShieldCheck,
  Send,
  HelpCircle,
} from 'lucide-react';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyingToken, setVerifyingToken] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Resend cooldown timer (60s)
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    } else if (user?.email) {
      setEmail(user.email);
    }

    const tokenParam = searchParams.get('token');
    // If 1-click token is present in URL, verify automatically!
    if (tokenParam) {
      handleAutoTokenVerify(tokenParam);
    }
  }, [searchParams, user]);

  // Cooldown interval
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4f46e5', '#38bdf8', '#10b981', '#f59e0b'],
    });
  };

  const handleAutoTokenVerify = async (token: string) => {
    setVerifyingToken(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/auth/verify?token=${encodeURIComponent(token)}`);
      const data = await res.json();
      setVerifyingToken(false);

      if (res.ok && data.success) {
        setVerifiedSuccess(true);
        triggerCelebration();
        success('Email Verified!', 'Your 100 Free Starter Credits have been unlocked!');
        await refreshUser();
        setTimeout(() => {
          router.push('/app');
        }, 1200);
      } else {
        setErrorMessage(data.error || 'Verification link expired or invalid. Please enter your 6-digit code below.');
      }
    } catch {
      setVerifyingToken(false);
      setErrorMessage('Network error while verifying link. Please enter your 6-digit code manually.');
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          email: email.trim() || user?.email,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setVerifiedSuccess(true);
        triggerCelebration();
        success('Verification Successful!', '100 Free Starter Credits added to your balance.');
        await refreshUser();
        setTimeout(() => {
          router.push('/app');
        }, 1200);
      } else {
        setErrorMessage(data.error || 'Incorrect code. Please double-check the code in your email.');
      }
    } catch {
      setLoading(false);
      setErrorMessage('Network error verifying code. Please try again.');
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || resending) return;
    const targetEmail = email.trim() || user?.email;
    if (!targetEmail) {
      toastError('Please specify an email address to resend the code.');
      return;
    }

    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail }),
      });
      const data = await res.json();
      setResending(false);

      if (res.ok && data.success) {
        success('Code Dispatched!', `A fresh 6-digit code was sent to ${targetEmail}`);
        setResendCooldown(60);
      } else {
        toastError(data.error || 'Failed to dispatch code');
      }
    } catch {
      setResending(false);
      toastError('Network error resending code');
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand/10 border border-brand/20 text-brand shadow-inner mb-2">
          {verifiedSuccess ? (
            <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-bounce" />
          ) : (
            <Mail className="w-8 h-8 text-brand" />
          )}
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {verifiedSuccess ? 'Account Fully Verified!' : 'Check Your Inbox'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          {verifiedSuccess
            ? 'Your 100 Free Starter Credits are now ready to spend on real traffic'
            : email
            ? `We sent a 6-digit code and instant link to ${email}`
            : 'Enter the 6-digit verification code sent to your email'}
        </p>
      </div>

      {/* Main Container */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-5">
        {/* State 1: Verifying Token via 1-Click Link */}
        {verifyingToken && (
          <div className="py-10 text-center space-y-3">
            <RotateCw className="w-8 h-8 animate-spin text-brand mx-auto" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Verifying your secure 1-click token...
            </p>
            <p className="text-[11px] text-slate-400">Unlocking your 100 Starter Credits</p>
          </div>
        )}

        {/* State 2: Verified Successfully */}
        {verifiedSuccess && !verifyingToken && (
          <div className="space-y-6 animate-fadeIn text-center">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold">
                Verification Complete
              </span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                +100 Free Credits Deposited!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Email confirmed! Auto-redirecting you to your dashboard now...
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-bold text-brand animate-pulse">
              <RotateCw className="w-4 h-4 animate-spin" />
              <span>Redirecting to your dashboard...</span>
            </div>
          </div>
        )}

        {/* State 3: Code Entry Form */}
        {!verifyingToken && !verifiedSuccess && (
          <form onSubmit={handleCodeSubmit} className="space-y-5">
            {/* Verification Methods Info Box */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-brand" />
                <span>Two Ways to Verify:</span>
              </div>
              <ul className="space-y-1 text-[11px] list-disc list-inside text-slate-500 dark:text-slate-400 font-medium">
                <li><strong className="text-slate-700 dark:text-slate-200">By Code:</strong> Enter the 6-digit code sent to your email below.</li>
                <li><strong className="text-slate-700 dark:text-slate-200">By Link:</strong> Click the direct 1-click verification link in your email.</li>
              </ul>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold pt-1 border-t border-slate-200/60 dark:border-white/5">
                * Email verification is required to launch campaigns and claim your 100 starter credits.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 6-Digit Code Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Enter 6-Digit Verification Code
                </label>
                <span className="text-[10px] text-slate-400 font-medium">Expires in 24h</span>
              </div>

              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setCode(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="489215"
                autoFocus
                className="w-full text-center py-3 text-2xl font-black font-mono tracking-[10px] rounded-2xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || code.trim().length !== 6}
              className="w-full py-3.5 px-4 rounded-2xl text-xs font-black bg-brand hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-lg shadow-brand/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              {loading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify Code &amp; Claim 100 Credits</span>
                </>
              )}
            </button>

            {/* Resend Code Action */}
            <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Didn&apos;t receive code?</span>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendCooldown > 0 || resending}
                className="font-bold text-brand hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-1"
              >
                {resending ? (
                  <>
                    <RotateCw className="w-3 h-3 animate-spin" /> Resending...
                  </>
                ) : resendCooldown > 0 ? (
                  `Resend in ${resendCooldown}s`
                ) : (
                  <>
                    <Send className="w-3 h-3" /> Resend Code
                  </>
                )}
              </button>
            </div>

            {/* Optional Skip Option */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/5 text-center">
              <Link
                href="/app"
                className="text-xs font-semibold text-slate-500 hover:text-brand dark:text-slate-400 dark:hover:text-brand-light transition-colors"
              >
                Skip for now &amp; go to Dashboard &rarr;
              </Link>
            </div>
          </form>
        )}
      </div>

      {/* Footer Info Box */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center space-y-1 text-xs text-slate-500 dark:text-slate-400">
        <p className="flex items-center justify-center gap-1 font-medium">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          Check your spam or junk folder if you don&apos;t see it within 2 minutes.
        </p>
        <p className="text-[11px]">
          Need help? Contact support at{' '}
          <a href="mailto:info@trafiloop.org" className="text-brand font-bold hover:underline">
            info@trafiloop.org
          </a>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <AuthHeader />
      <div className="flex-1 flex items-center justify-center p-4">
        <Suspense
          fallback={
            <div className="py-12 text-center text-xs text-slate-500 font-bold">
              Loading verification engine...
            </div>
          }
        >
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}
