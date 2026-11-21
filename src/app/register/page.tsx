'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { isDisposableEmail } from '@/lib/disposable-emails';
import { InlineError } from '@/components/ui/InlineError';
import { AuthHeader } from '@/components/ui/AuthHeader';
import {
  Mail,
  Lock,
  User,
  Gift,
  Sparkles,
  ShieldCheck,
  Globe,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCw,
} from 'lucide-react';

interface FieldErrors {
  username?: string;
  email?: string;
  website?: string;
  password?: string;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();
  const { success } = useToast();

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // Live Username Availability Check State
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'available' | 'taken'>('idle');
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const checkTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setReferralCode(ref.toUpperCase());
    }
  }, [searchParams]);

  // Live Debounced Username Availability Check
  useEffect(() => {
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (checkTimerRef.current) {
      clearTimeout(checkTimerRef.current);
    }

    if (!clean || clean.length < 5) {
      setUsernameStatus('idle');
      setUsernameChecking(false);
      setUsernameSuggestions([]);
      return;
    }

    setUsernameChecking(true);
    checkTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(clean)}`);
        const data = await res.json();
        setUsernameChecking(false);

        if (data.available) {
          setUsernameStatus('available');
          setUsernameSuggestions([]);
          setFieldErrors((prev) => {
            const next = { ...prev };
            delete next.username;
            return next;
          });
        } else {
          setUsernameStatus('taken');
          setUsernameSuggestions(data.suggestions || []);
          setFieldErrors((prev) => ({
            ...prev,
            username: data.error || `@${clean} is already taken`,
          }));
        }
      } catch {
        setUsernameChecking(false);
      }
    }, 280);

    return () => {
      if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
    };
  }, [username]);

  const selectSuggestion = (sug: string) => {
    setUsername(sug);
    setUsernameStatus('available');
    setUsernameSuggestions([]);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.username;
      return next;
    });
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (errorMsg) setErrorMsg(null);
  };

  const handleEmailBlur = () => {
    if (!email.trim()) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors((prev) => ({
        ...prev,
        email: 'Please enter a valid email address (e.g. name@domain.com).',
      }));
    } else if (isDisposableEmail(email.trim())) {
      setFieldErrors((prev) => ({
        ...prev,
        email: 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
      }));
    } else {
      clearFieldError('email');
    }
  };

  const handleWebsiteBlur = () => {
    if (!website.trim()) return;
    const clean = website.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
    if (!clean.includes('.') || clean.length < 4) {
      setFieldErrors((prev) => ({
        ...prev,
        website: 'Please enter a valid website domain (e.g. yoursite.com or blog.blogspot.com).',
      }));
    } else {
      clearFieldError('website');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors: FieldErrors = {};

    if (!username.trim()) {
      errors.username = 'Please choose a username for your account.';
    } else if (username.trim().length < 5) {
      errors.username = 'Username must be at least 5 characters.';
    } else if (usernameStatus === 'taken') {
      errors.username = 'This username is already taken. Try one of the suggestions below.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address format.';
    } else if (isDisposableEmail(email.trim())) {
      errors.email = 'Temporary or disposable email addresses are not allowed. Please use a permanent email.';
    }

    if (!website.trim()) {
      errors.website = 'Your website or blog domain is required.';
    }

    if (!password) {
      errors.password = 'Password is required to secure your account.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg('Please complete all highlighted fields with valid information.');
      return;
    }

    setLoading(true);
    const res = await register(
      username.trim(),
      displayName.trim() || username.trim(),
      email.trim(),
      password,
      referralCode.trim(),
      website.trim()
    );
    setLoading(false);

    if (res.success) {
      success('Account Created!', 'A 6-digit verification code has been dispatched to your email.');
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } else {
      // Automatic detection: if user already exists, redirect to login with pre-filled email!
      const errorText = (res.error || '').toLowerCase();
      if (res.code === 'EMAIL_EXISTS' || errorText.includes('already exists')) {
        setErrorMsg('An account with this email already exists. Redirecting you to sign in...');
        setTimeout(() => {
          router.push(`/login?email=${encodeURIComponent(email.trim())}&existing=true`);
        }, 800);
      } else if (errorText.includes('disposable') || errorText.includes('temporary') || errorText.includes('permanent') || errorText.includes('mx records')) {
        setFieldErrors((prev) => ({
          ...prev,
          email: res.error || 'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
        }));
        setErrorMsg(res.error || 'Temporary or disposable email addresses are not allowed. Please use a permanent email.');
      } else {
        setErrorMsg(res.error || 'Registration failed. Please review your details.');
      }
    }
  };

  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Title */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Claim Your 100 Free Starter Credits
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          Join the zero-bot, dwell-time verified multi-platform exchange
        </p>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 shadow-xl space-y-6">
        {/* Starter Bonus & Email Verification Information Banner */}
        <div className="p-4 rounded-2xl bg-brand/10 border border-brand/20 space-y-1.5 text-xs text-brand-dark dark:text-brand-light font-medium">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-brand shrink-0" />
            <strong className="font-black text-slate-900 dark:text-white">100 Free Starter Credits Included</strong>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            After registering, you can verify your email immediately using your 6-digit code or the 1-click link in your email. You can explore the dashboard anytime, but email verification is required before launching campaigns.
          </p>
        </div>

        {/* Unified Full-Width Form Flow with Clean Vertical Rhythm */}
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          {/* Field 1: Username with Live Availability & Suggestions */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Username
              </label>

              {/* Live Availability Status Indicator */}
              <div className="text-[11px] font-bold">
                {usernameChecking ? (
                  <span className="text-slate-400 flex items-center gap-1">
                    <RotateCw className="w-3 h-3 animate-spin" /> Checking...
                  </span>
                ) : usernameStatus === 'available' ? (
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-fadeIn">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Available
                  </span>
                ) : usernameStatus === 'taken' ? (
                  <span className="text-rose-500 flex items-center gap-1 animate-fadeIn">
                    <XCircle className="w-3.5 h-3.5" /> Already Taken
                  </span>
                ) : (
                  <span className="text-slate-400 text-[10px]">Min 5 characters</span>
                )}
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                  clearFieldError('username');
                }}
                placeholder="alex_creator"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.username
                    ? 'border-rose-400 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 ring-1 ring-rose-400/20'
                    : usernameStatus === 'available'
                    ? 'border-emerald-400 dark:border-emerald-500/50 bg-emerald-50/20 dark:bg-emerald-950/10'
                    : 'border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas focus:border-brand'
                }`}
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Clickable Username Suggestions */}
            {usernameSuggestions.length > 0 && (
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5 animate-fadeIn">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                  Available alternative suggestions (click to use):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {usernameSuggestions.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => selectSuggestion(sug)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-white dark:bg-obsidian-card hover:bg-brand hover:text-white text-brand border border-brand/20 transition-all hover:scale-105 active:scale-95 shadow-2xs"
                    >
                      +{sug}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {fieldErrors.username && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 pt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{fieldErrors.username}</span>
              </div>
            )}
          </div>

          {/* Field 2: Display Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Display Name</label>
              <span className="text-[10px] text-slate-500 font-medium">Optional</span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Rivers"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand transition-colors"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Field 3: Permanent Email Address */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Permanent Email Address</label>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Real Domain Required</span>
            </div>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                onBlur={handleEmailBlur}
                placeholder="alex@gmail.com"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.email
                    ? 'border-rose-400 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 ring-1 ring-rose-400/20'
                    : 'border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas focus:border-brand'
                }`}
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {fieldErrors.email && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 pt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{fieldErrors.email}</span>
              </div>
            )}
          </div>

          {/* Field 4: Primary Website or Blog */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Your Primary Website or Blog
              </label>
              <span className="text-[10px] text-brand font-bold">1 Site / Account</span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={website}
                onChange={(e) => {
                  setWebsite(e.target.value);
                  clearFieldError('website');
                }}
                onBlur={handleWebsiteBlur}
                placeholder="e.g. yoursite.com or myblog.blogspot.com"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.website
                    ? 'border-rose-400 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 ring-1 ring-rose-400/20'
                    : 'border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas focus:border-brand'
                }`}
              />
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {fieldErrors.website ? (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 pt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{fieldErrors.website}</span>
              </div>
            ) : (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                Type with or without https:// or www. Accepts root domains &amp; Google Blogspot (*.blogspot.com).
              </p>
            )}
          </div>

          {/* Field 5: Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Password</label>
              <span className="text-[10px] text-slate-500 font-medium">Min 8 characters</span>
            </div>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                placeholder="••••••••••••"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.password
                    ? 'border-rose-400 dark:border-rose-500 bg-rose-50/30 dark:bg-rose-950/20 ring-1 ring-rose-400/20'
                    : 'border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas focus:border-brand'
                }`}
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {fieldErrors.password && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 pt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{fieldErrors.password}</span>
              </div>
            )}
          </div>

          {/* Field 6: Referral Code (Optional) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Referral Code</label>
              <span className="text-[10px] text-slate-500 font-medium">Optional</span>
            </div>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="e.g. TRAFIOFFICIAL"
              className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
            />
          </div>

          {/* Top Form Alert Error Banner */}
          <InlineError message={errorMsg} />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-black text-xs bg-brand hover:bg-brand-hover text-white shadow-lg shadow-brand/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Creating Account...' : 'Create Account & Claim 100 Credits'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 dark:border-white/5 text-center text-xs text-slate-600 dark:text-slate-400 space-y-2">
          <div>
            Already registered?{' '}
            <Link href="/login" prefetch={true} className="text-brand hover:underline font-bold">
              Sign In to Workspace
            </Link>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Disposable email domain blocklist enforced</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      {/* Sticky Static Header with Logo & Smooth Scroll Animation */}
      <AuthHeader mode="register" />

      {/* Main Form Content */}
      <main className="flex-1 flex flex-col justify-center items-center px-4 py-10">
        <Suspense fallback={<div className="text-xs text-slate-500 font-bold">Loading registration...</div>}>
          <RegisterForm />
        </Suspense>
      </main>
    </div>
  );
}
