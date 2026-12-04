'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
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

interface CampaignNotifSummary {
  totalNewCount: number;
  newCreditPaidCount: number;
  newReciprocalCount: number;
  latestCampaignTitle: string | null;
  latestCampaignAt: string | null;
}

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { info } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [notifSummary, setNotifSummary] = useState<CampaignNotifSummary>({
    totalNewCount: 0,
    newCreditPaidCount: 0,
    newReciprocalCount: 0,
    latestCampaignTitle: null,
    latestCampaignAt: null,
  });

  const isViewerRoute = pathname?.startsWith('/app/viewer');

  const fetchCampaignNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const since =
        typeof window !== 'undefined'
          ? localStorage.getItem('trafiloop_seen_campaigns_at') || ''
          : '';
      const url = since
        ? `/api/campaigns/notifications?since=${encodeURIComponent(since)}`
        : '/api/campaigns/notifications';
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      setNotifSummary({
        totalNewCount: data.totalNewCount || 0,
        newCreditPaidCount: data.newCreditPaidCount || 0,
        newReciprocalCount: data.newReciprocalCount || 0,
        latestCampaignTitle: data.latestCampaignTitle || null,
        latestCampaignAt: data.latestCampaignAt || null,
      });

      // On Desktop: show a simple, polite notification once per new campaign arrival
      if (
        typeof window !== 'undefined' &&
        window.innerWidth >= 1024 &&
        (data.totalNewCount || 0) > 0 &&
        data.latestCampaignAt
      ) {
        const lastToastAt = sessionStorage.getItem('trafiloop_desktop_toast_at');
        if (lastToastAt !== data.latestCampaignAt) {
          sessionStorage.setItem('trafiloop_desktop_toast_at', data.latestCampaignAt);
          info(
            `${data.totalNewCount} New Campaign${data.totalNewCount > 1 ? 's' : ''} to View!`,
            data.latestCampaignTitle
              ? `New listing available: "${data.latestCampaignTitle}". Visit Earn Queue to watch & earn credits.`
              : 'You have new campaigns waiting in Visit to Earn & 1:1 Loop.'
          );
        }
      }
    } catch {
      // silent
    }
  }, [user, info]);

  useEffect(() => {
    if (!user) return;
    fetchCampaignNotifications();
    const interval = setInterval(fetchCampaignNotifications, 25000);
    const handleSeen = () => {
      setNotifSummary((prev) => ({
        ...prev,
        totalNewCount: 0,
        newCreditPaidCount: 0,
        newReciprocalCount: 0,
      }));
    };
    window.addEventListener('trafiloop:campaigns-seen', handleSeen);
    return () => {
      clearInterval(interval);
      window.removeEventListener('trafiloop:campaigns-seen', handleSeen);
    };
  }, [user, fetchCampaignNotifications]);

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
    { href: '/app', label: 'Home', icon: LayoutDashboard, badgeCount: 0 },
    { href: '/app/watch', label: 'Earn', icon: Globe, badgeCount: notifSummary.newCreditPaidCount },
    { href: '/app/views-for-views', label: '1:1 Loop', icon: Repeat, badgeCount: notifSummary.newReciprocalCount },
    { href: '/app/campaigns', label: 'Campaigns', icon: Layers, badgeCount: 0 },
    { href: '/app/rewards', label: 'Rewards', icon: Gift, badgeCount: 0 },
  ];

  return (
    <div className="min-h-dvh flex bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white transition-colors">
      {/* Desktop Sticky Sidebar */}
      <Sidebar
        className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto"
        newCreditCount={notifSummary.newCreditPaidCount}
        newReciprocalCount={notifSummary.newReciprocalCount}
      />

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full flex overflow-y-auto">
            <Sidebar
              className="w-full min-h-full"
              onNavigate={() => setMobileSidebarOpen(false)}
              newCreditCount={notifSummary.newCreditPaidCount}
              newReciprocalCount={notifSummary.newReciprocalCount}
            />
          </div>
        </div>
      )}

      {/* Main Content Area - Natural Document Scroll on Mobile */}
      <div className="flex-1 flex flex-col min-w-0 min-h-dvh">
        <TopHUD
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          newCampaignCount={notifSummary.totalNewCount}
          newCreditCount={notifSummary.newCreditPaidCount}
          newReciprocalCount={notifSummary.newReciprocalCount}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto space-y-6 sm:space-y-8">
          {user.profile_policy_blocked && (
            <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-800 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <strong className="font-black block">Profile Publishing Restricted (Inactivity Policy)</strong>
                <span>
                  {user.profile_policy_block_reason ||
                    'Your profile was restricted after prolonged inactivity following reminder emails. You can still log in and view your dashboard. Contact info@trafiloop.org to request restoration.'}
                </span>
              </div>
              <a
                href="mailto:info@trafiloop.org?subject=Profile%20Restoration%20Request"
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold shrink-0 text-center"
              >
                Contact Support
              </a>
            </div>
          )}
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
                className={`relative flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors touch-manipulation min-w-[56px] ${
                  active
                    ? 'text-brand bg-brand/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4 h-4 ${active ? 'text-brand' : ''}`} />
                  {item.badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-sm ring-2 ring-white dark:ring-obsidian-card animate-pulse">
                      {item.badgeCount > 99 ? '99+' : item.badgeCount}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
