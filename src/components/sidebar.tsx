'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  PlayCircle, 
  Repeat, 
  Flame, 
  Megaphone, 
  Users, 
  Share2, 
  UserCheck, 
  ShieldAlert, 
  Coins, 
  Sparkles 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, wallet } = useApp();

  const navItems = [
    { href: '/app', label: 'Overview', icon: LayoutDashboard },
    { href: '/app/watch', label: 'Watch to Earn', icon: PlayCircle, badge: 'Paid' },
    { href: '/app/reciprocal', label: 'Views-for-Views', icon: Repeat, badge: '1:1 Zero' },
    { href: '/app/rewards', label: 'Rewards to Earn', icon: Flame, badge: currentUser ? `${currentUser.streak_count}d` : undefined },
    { href: '/app/campaigns', label: 'My Campaigns', icon: Megaphone },
    { href: '/app/referrals', label: 'Refer & Earn', icon: Users, badge: '50c' },
    { href: '/app/platforms', label: 'Connected Platforms', icon: Share2 },
    { href: '/app/profile', label: 'Profile & Security', icon: UserCheck },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({
      href: '/sys-admin',
      label: 'Admin Console',
      icon: ShieldAlert,
      badge: 'Admin',
    });
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 z-30 border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-neutral-200 dark:border-neutral-800">
          <Link href="/app" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-neutral-900 dark:text-neutral-100 text-sm">
              TL
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-neutral-900 dark:text-neutral-100">
                TrafiLoop Workspace
              </span>
              <span className="text-[10px] text-neutral-500 font-mono">
                Active Silos: 4 Channels
              </span>
            </div>
          </Link>
        </div>

        {/* User Balance Overview Card */}
        <div className="p-4 mx-3 my-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span className="flex items-center gap-1 font-medium">
              <Coins className="w-3.5 h-3.5" />
              Available Balance
            </span>
            <span className="text-[10px] font-mono uppercase bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 rounded text-neutral-700 dark:text-neutral-300">
              Instant
            </span>
          </div>
          <div className="text-xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-baseline gap-1">
            {formatCoins(wallet?.coin_balance || 0)}
            <span className="text-xs font-normal text-neutral-500">Credits</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60">
            <span>Locked in Escrow:</span>
            <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
              {formatCoins(wallet?.escrow_balance || 0)} c
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                    isActive 
                      ? 'bg-neutral-300 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100'
                      : 'bg-neutral-200/70 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Quick Status */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 space-y-1">
          <div className="flex items-center justify-between">
            <span>Dwell Guard:</span>
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">Active (5s)</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Single Session:</span>
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">Locked</span>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-around py-2 px-2">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium p-1.5 rounded-lg transition-colors ${
                isActive
                  ? 'text-neutral-900 dark:text-neutral-100 font-bold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
