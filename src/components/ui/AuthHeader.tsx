'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Globe, Sparkles, LogIn, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface AuthHeaderProps {
  mode?: 'login' | 'register' | 'verify';
}

export function AuthHeader({ mode = 'register' }: AuthHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollUp, setScrollUp] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 20);

      // Detect scrolling up vs scrolling down
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        // Scrolling down
        setScrollUp(false);
      } else {
        // Scrolling up
        setScrollUp(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 transform ${
        scrollUp ? 'translate-y-0 opacity-100' : '-translate-y-full md:translate-y-0 opacity-90'
      } ${
        scrolled
          ? 'bg-white/85 dark:bg-obsidian-canvas/85 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-sm'
          : 'bg-white/60 dark:bg-obsidian-canvas/60 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo & Back to Home */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 group transition-transform hover:scale-[1.02]"
            title="Return to TrafiLoop Homepage"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand/20">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg text-slate-900 dark:text-white tracking-tight">
              TrafiLoop<span className="text-brand">.org</span>
            </span>
          </Link>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {mode === 'register' ? (
            <Link
              href="/login"
              prefetch={true}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition-all"
            >
              <LogIn className="w-3.5 h-3.5 text-brand" />
              <span>Sign In</span>
            </Link>
          ) : (
            <Link
              href="/register"
              prefetch={true}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>100 Free Credits</span>
            </Link>
          )}

          <div className="pl-1 border-l border-slate-200 dark:border-white/10">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
