'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ShieldCheck, 
  ArrowRight, 
  AlertCircle, 
  Sparkles, 
  Mail, 
  Lock, 
  User, 
  CheckCircle2 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { isDisposableEmail } from '@/lib/security/disposable-domains';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const refCodeParam = searchParams.get('ref') || '';

  const { registerUser, profiles, switchUser } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [referralCode, setReferralCode] = useState(refCodeParam);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (refCodeParam) {
      setReferralCode(refCodeParam);
      setMode('signup');
    }
  }, [refCodeParam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'signup') {
      if (isDisposableEmail(cleanEmail)) {
        setErrorMsg('Registration with disposable or temporary email addresses is prohibited on TrafiLoop.org. Please use a legitimate email provider.');
        return;
      }

      const res = registerUser({
        username: username.trim(),
        displayName: displayName.trim() || username.trim(),
        email: cleanEmail,
        referralCode: referralCode.trim() || undefined,
      });

      if (res.success) {
        router.push('/verify-email');
      } else {
        setErrorMsg(res.error || 'Failed to register account.');
      }
    } else {
      // Sign in check
      const user = profiles.find((p) => p.email.toLowerCase() === cleanEmail);
      if (user) {
        switchUser(user.id);
        router.push('/app');
      } else {
        setErrorMsg('No user registered with this email address. Switch to "Create Account" below.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link href="/" className="inline-flex items-center gap-2 group mb-2">
          <div className="w-10 h-10 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-lg text-neutral-900 dark:text-neutral-100 shadow-sm transition-transform group-hover:scale-105">
            TL
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-neutral-900 dark:text-neutral-100">
            TrafiLoop<span className="text-neutral-400">.org</span>
          </span>
        </Link>
        <h2 className="text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-100">
          {mode === 'signup' ? 'Create Your Creator Account' : 'Welcome Back to Workspace'}
        </h2>
        <p className="text-xs text-neutral-500">
          {mode === 'signup'
            ? 'Sign up with a legitimate email to unlock 100 Free Starter Credits.'
            : 'Access your active platform campaigns, queues, and earnings.'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-neutral-100/60 dark:bg-neutral-900/60 py-8 px-6 sm:px-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-neutral-200 dark:bg-neutral-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'signin'
                  ? 'bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-neutral-500" />
              <span>Create Account</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Alex Vance"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Unique Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. alex_vance"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs font-mono focus:ring-1 focus:ring-neutral-400"
                  />
                  <p className="text-[10px] text-neutral-500">
                    3-24 characters (letters, numbers, underscores).
                  </p>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@creativestudio.com"
                className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400"
              />
              {mode === 'signup' && (
                <p className="text-[10px] text-neutral-500 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-neutral-500" />
                  <span>Real emails only. Disposable domains are blocked at the trigger layer.</span>
                </p>
              )}
            </div>

            {mode === 'signup' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center justify-between">
                  <span>Referral Code (Optional)</span>
                  <span className="text-[10px] font-normal text-neutral-500">+50 Bonus Eligible</span>
                </label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="e.g. ALEX2026"
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs font-mono uppercase focus:ring-1 focus:ring-neutral-400"
                />
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-xs text-neutral-800 dark:text-neutral-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-neutral-600 dark:text-neutral-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-extrabold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{mode === 'signup' ? 'Complete Registration & Get 100 Credits' : 'Sign In to Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts Switcher Pill */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center space-y-2">
            <span className="text-[11px] text-neutral-500 font-mono">
              Quick Test Demo Access:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
              {profiles.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    switchUser(p.id);
                    router.push('/app');
                  }}
                  className="px-2.5 py-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[11px] font-mono transition-colors"
                >
                  @{p.username} {p.role === 'admin' ? '(Admin)' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-50 dark:bg-neutral-950" />}>
      <LoginFormContent />
    </Suspense>
  );
}
