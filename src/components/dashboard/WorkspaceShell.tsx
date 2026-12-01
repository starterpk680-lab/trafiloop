'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopHUD } from '@/components/dashboard/TopHUD';
import { WorkspaceSkeleton } from '@/components/ui/ShimmerSkeleton';
import {
  Sparkles,
  UserPlus,
  LayoutDashboard,
  Globe,
  Repeat,
  Layers,
  Gift,
} from 'lucide-react';

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);

  const isViewerRoute = pathname?.startsWith('/app/viewer');

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadTimedOut(true);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if ((!loading || loadTimedOut) && !user) {
      const target = pathname || '/app/views-for-views';
      router.replace(`/register?redirect=${encodeURIComponent(target)}`);
    }
  }, [user, loading, loadTimedOut, router, pathname]);

  if (loading && !loadTimedOut) {
    return <WorkspaceSkeleton />;
  }

  if (!user) {
    const target = pathname || '/app/views-for-views';
    return (
      <div className="min-h-dvh bg-slate-950 flex flex-col items-center justify-center gap-5 text-white px-4 text-center">
        <div className="p-4 rounded-3xl bg-brand/10 border border-brand/20 text-brand shadow-lg shadow-brand/10">
          <Sparkles className="w-8 h-8 text-brand animate-pulse" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">Create Your Account to Access Exchange</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Sign up with your website to access the 1:1 Reciprocal Loop and immediately unlock{' '}
            <strong className="text-emerald-400 font-bold">+100 Free Starter Credits</strong>.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 w-full max-w-sm">
          <Link
            href={`/register?redirect=${encodeURIComponent(target)}`}
            className="w-full sm:flex-1 px-6 py-3 rounded-2xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all text-center flex items-center justify-center gap-2 touch-manipulation"
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up (100 Free Credits)</span>
          </Link>
          <Link
            href={`/login?redirect=${encodeURIComponent(target)}`}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors text-center touch-manipulation"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const mobileNavItems = [
    { href: '/app', label: 'Home', icon: LayoutDashboard },
    { href: '/app/watch', label: 'Earn', icon: Globe },
    { href: '/app/views-for-views', label: '1:1 Loop', icon: Repeat },
    { href: '/app/campaigns', label: 'Campaigns', icon: Layers },
    { href: '/app/rewards', label: 'Rewards', icon: Gift },
  ];

  return (
    <div className="min-h-dvh flex bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      {/* Desktop Sticky Sidebar */}
      <Sidebar className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto" />

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full flex overflow-y-auto">
            <Sidebar className="w-full min-h-full" onNavigate={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area - Natural Document Scroll on Mobile */}
      <div className="flex-1 flex flex-col min-w-0 min-h-dvh">
        <TopHUD onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto space-y-6 sm:space-y-8">
          {children}
        </main>
      </div>

      {/* Mobile Quick Bottom Navigation Bar (Hidden inside fullscreen viewer) */}
      {!isViewerRoute && (
        <nav
          aria-label="Mobile dashboard navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-obsidian-border bg-white/95 dark:bg-obsidian-card/95 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-lg"
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors touch-manipulation min-w-[56px] ${
                  active
                    ? 'text-brand bg-brand/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-brand' : ''}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
