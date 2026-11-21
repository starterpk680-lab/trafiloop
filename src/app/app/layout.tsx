'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopHUD } from '@/components/dashboard/TopHUD';
import { WorkspaceSkeleton } from '@/components/ui/ShimmerSkeleton';
import { Sparkles, UserPlus } from 'lucide-react';
import Link from 'next/link';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);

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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-5 text-white px-4 text-center">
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
            className="w-full sm:flex-1 px-6 py-3 rounded-2xl text-xs font-black bg-brand hover:bg-brand-hover text-white shadow-xl shadow-brand/25 transition-all text-center flex items-center justify-center gap-2 hover:scale-[1.02]"
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up (100 Free Credits)</span>
          </Link>
          <Link
            href={`/login?redirect=${encodeURIComponent(target)}`}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors text-center"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      <head>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      {/* Desktop Sidebar */}
      <Sidebar className="hidden lg:flex" />

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 h-full flex">
            <Sidebar className="w-full h-full" onNavigate={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <TopHUD onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
