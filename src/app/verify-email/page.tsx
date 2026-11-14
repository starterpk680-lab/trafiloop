'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { 
  Mail, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Coins 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { currentUser, confirmUserEmail, wallet } = useApp();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(currentUser?.welcome_bonus_claimed || false);

  const handleVerify = () => {
    if (!currentUser) return;
    setIsVerifying(true);

    const res = confirmUserEmail(currentUser.id);
    setIsVerifying(false);

    if (res.success) {
      setIsVerified(true);
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // fallback
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
          {isVerified ? (
            <CheckCircle2 className="w-8 h-8 text-neutral-800 dark:text-neutral-200" />
          ) : (
            <Mail className="w-8 h-8 text-neutral-800 dark:text-neutral-200" />
          )}
        </div>

        <h2 className="text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-100">
          {isVerified ? 'Email Confirmed & Welcome Bonus Unlocked!' : 'Confirm Your Email Address'}
        </h2>

        <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
          {isVerified
            ? 'Your account is verified with full access to platform channels. +100 Starter Credits have been credited to your wallet.'
            : `We have sent a verification confirmation to ${currentUser?.email || 'your email'}. Real-email verification protects our exchange economy against disposable burner bots.`}
        </p>

        <div className="bg-neutral-100/60 dark:bg-neutral-900/60 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-4">
          <div className="p-4 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Welcome Bonus Package
            </span>
            <span className="font-mono font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-1">
              <Coins className="w-4 h-4" />
              +100 Credits
            </span>
          </div>

          {isVerified ? (
            <button
              onClick={() => router.push('/app')}
              className="w-full py-3 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter TrafiLoop Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="w-full py-3 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isVerifying ? 'Verifying...' : 'Simulate Clicking Email Link & Claim 100 Credits'}</span>
            </button>
          )}

          <div className="text-[11px] text-neutral-500 flex items-center justify-center gap-1.5 pt-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anti-Abuse Verification: Disposable emails automatically rejected.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
