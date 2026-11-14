'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Globe, 
  Youtube, 
  Instagram, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Layers
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, isLoaded } = useApp();

  const navLinks = [
    { href: '/website-traffic-exchange', label: 'Websites', icon: Globe },
    { href: '/youtube-watch-exchange', label: 'YouTube', icon: Youtube },
    { href: '/instagram-engagement', label: 'Instagram', icon: Instagram },
    { href: '/tiktok-engagement', label: 'TikTok', icon: Layers },
    { href: '/free-credits', label: 'Free Credits', icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/90 dark:bg-neutral-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center font-bold text-lg text-neutral-900 dark:text-neutral-100 shadow-sm transition-transform group-hover:scale-105">
            TL
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 text-lg leading-tight">
              TrafiLoop<span className="text-neutral-400 dark:text-neutral-600">.org</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-medium">
              Verified Traffic Exchange
            </span>
          </div>
        </Link>

        {/* Public Desktop Navigation Pillars */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                }`}
              >
                <Icon className="w-4 h-4 text-neutral-500" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action / Auth CTA */}
        <div className="flex items-center gap-3">
          {isLoaded && currentUser ? (
            <Link
              href="/app"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all shadow-sm flex items-center gap-2"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/login?mode=signup"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all shadow-sm flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Get 100 Credits</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
