'use client';

import {
  BarChart3,
  Bell,
  ClipboardList,
  Clock,
  CreditCard,
  ScrollText,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { navIconClass, navLinkClass } from '@/components/nav-styles';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [
  { href: '/admin', label: 'Overview', icon: BarChart3, exact: true },
  { href: '/admin/schools', label: 'Schools', icon: ClipboardList },
  { href: '/admin/trials', label: 'Trials and subscriptions', icon: Clock },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/audit', label: 'Audit history', icon: ScrollText },
  { href: '/admin/settings', label: 'Plans and settings', icon: Settings },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="no-scrollbar flex gap-1 overflow-x-auto text-sm lg:flex-col">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={navLinkClass(active)}
          >
            <Icon className={navIconClass(active)} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Polls for unread notifications once a minute and shows the count. */
export function NotificationBell({ initial }: { initial: number }) {
  return (
    <Link
      href="/admin#notifications"
      className="relative grid size-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:text-brand-blue"
    >
      <Bell className="size-4" aria-hidden />
      <span className="sr-only">Notifications</span>
      <UnreadCount initial={initial} />
    </Link>
  );
}

function UnreadCount({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch('/admin/notifications/feed', { cache: 'no-store' });
        if (res.ok) setCount(((await res.json()) as { unread: number }).unread);
      } catch {
        // Offline for a moment; try again next minute.
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, []);
  if (count === 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-destructive ring-2 ring-white px-1 text-[10px] font-semibold text-destructive-foreground">
      {count > 99 ? '99+' : count}
    </span>
  );
}
