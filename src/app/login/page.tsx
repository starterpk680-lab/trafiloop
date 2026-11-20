'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { InlineError } from '@/components/ui/InlineError';
import { Mail, Lock, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthHeader } from '@/components/ui/AuthHeader';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { success } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [existingUserDetected, setExistingUserDetected] = useState(false);

  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const urlEmail = searchParams.get('email');
    const isExisting = searchParams.get('existing') === 'true';

    if (urlEmail) {
      setEmail(urlEmail);
      if (isExisting) {
        setExistingUserDetected(true);
      }
      // Auto-focus password input after pre-filling email
      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 150);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      success('Welcome Back!', 'Authentication verified. Redirecting to your workspace...');
      const redirectTarget = searchParams.get('redirect') || '/app';
      router.push(redirectTarget);
    } else {
      setErrorMsg(res.error || 'Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Title */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Sign In to Your Account
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          Access your isolated exchange channels, live campaigns &amp; coin wallet
        </p>
      </div>

      {/* Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-6">
        {/* Existing Account Detection Banner */}
        {existingUserDetected && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-200 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold block">Account Already Registered</span>
              <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
                We found your existing account for <strong className="font-mono">{email}</strong>. Enter your password below to sign in.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="name@example.com"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand transition-colors"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Password</label>
              <span className="text-[10px] text-slate-500 font-medium">Security Encrypted</span>
            </div>
            <div className="relative">
              <input
                ref={passwordInputRef}
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="••••••••••••"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand transition-colors"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <InlineError message={errorMsg} />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-black text-xs bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 dark:border-white/5 text-center text-xs text-slate-600 dark:text-slate-400 space-y-2">
          <div>
            Don&apos;t have an account?{' '}
            <Link href="/register" prefetch={true} className="text-brand hover:underline font-bold">
              Create Account (+100 Free Credits)
            </Link>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Real-human verification gate active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      {/* Sticky Static Header with Logo & Smooth Animation */}
      <AuthHeader mode="login" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center items-center px-4 py-10">
        <Suspense fallback={<div className="text-xs text-slate-500 font-bold">Loading login...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
