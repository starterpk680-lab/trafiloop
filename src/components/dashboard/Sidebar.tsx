'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { formatCoins } from '@/lib/utils';
import {
  LayoutDashboard,
  Globe,
  Repeat,
  Gift,
  Layers,
  Users2,
  UserCheck,
  Flame,
  Coins,
  LogOut,
  ExternalLink,
  ShieldAlert,
  X,
} from 'lucide-react';

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
  newCreditCount?: number;
  newReciprocalCount?: number;
}

export function Sidebar({
  className = '',
  onNavigate,
  newCreditCount = 0,
  newReciprocalCount = 0,
}: SidebarProps) {
  const pathname = usePathname();
  const { user, wallet, logout } = useAuth();

  const navigationItems = [
    { href: '/app', label: 'Overview', icon: LayoutDashboard },
    { href: '/app/watch', label: 'Visit to Earn', icon: Globe, badge: 'Coins' },
    { href: '/app/views-for-views', label: '1:1 Site Exchange', icon: Repeat, badge: '1:1' },
    { href: '/app/rewards', label: 'Rewards to Earn', icon: Gift, highlight: true },
    { href: '/app/campaigns', label: 'My Website Campaigns', icon: Layers },
    { href: '/app/refer', label: 'Refer & Earn', icon: Users2 },
    { href: '/app/profile', label: 'Profile & Security', icon: UserCheck },
  ];

  return (
    <aside
      className={`w-64 shrink-0 flex flex-col justify-between border-r border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-4 select-none transition-colors ${className}`}
    >
      <div className="space-y-6">
        {/* Brand & Mobile Close Button */}
        <div className="flex items-center justify-between px-2">
          <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand/20 group-hover:scale-105 transition-transform">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-1">
                TrafiLoop<span className="text-brand">.org</span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Website Traffic Exchange</span>
            </div>
          </Link>

          {onNavigate && (
            <button
              onClick={onNavigate}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Close navigation drawer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* User Quick Stats Banner */}
        <div className="rounded-2xl border border-slate-200 dark:border-obsidian-border/80 bg-slate-50 dark:bg-obsidian-canvas/60 p-3 space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              Coin Balance
            </span>
            <span className="tabular-nums font-black text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              {formatCoins(wallet?.coin_balance || 0)}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-white/5">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              Daily Streak
            </span>
            <span className="tabular-nums font-black text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
              {user?.streak_count || 0}d
            </span>
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-brand text-white shadow-md shadow-brand/20'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : item.highlight ? 'text-amber-500' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <div className="flex items-center gap-1">
                    {item.href === '/app/watch' && newCreditCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                        {newCreditCount > 99 ? '99+' : newCreditCount}
                      </span>
                    )}
                    {item.href === '/app/views-for-views' && newReciprocalCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                        {newReciprocalCount > 99 ? '99+' : newReciprocalCount}
                      </span>
                    )}
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Admin Link for Admin Role */}
        {user?.role === 'admin' && (
          <div className="pt-2">
            <Link
              href="/sys-admin"
              onClick={onNavigate}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                pathname === '/sys-admin'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                  : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>Admin Console</span>
              </div>
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase bg-rose-600 text-white">
                SYS
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* User profile card & Logout */}
      <div className="pt-4 border-t border-slate-200 dark:border-obsidian-border space-y-3">
        <div className="flex items-center gap-3 px-2">
          <img
            src={user?.avatar_url || 'https://api.dicebear.com/7.x/identicon/svg?seed=user'}
            alt={user?.username || 'User'}
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-white/10 object-cover"
          />
          <div className="min-w-0 flex-1">
            <span className="font-black text-xs text-slate-900 dark:text-white block truncate">
              {user?.display_name || user?.username}
            </span>
            <span className="text-[10px] text-slate-500 block truncate font-mono">
              @{user?.username}
            </span>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
