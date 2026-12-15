import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShell, SignOutButton } from '@/components/app-shell';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { adminLogout } from '../auth-actions';
import { AdminNav, NotificationBell } from './nav';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin · Trafiloop' },
  robots: { index: false },
};
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();
  const unread = await db().notification.count({ where: { userId: session.userId, readAt: null } });
  return (
    <AppShell
      badge={
        <span className="rounded-full bg-gradient-to-r from-brand-blue to-brand-purple px-3 py-1 text-xs font-semibold tracking-wide text-white shadow-sm shadow-brand-blue/25">
          Super Admin
        </span>
      }
      userName={session.user.name}
      userRole="Platform administrator"
      extras={<NotificationBell initial={unread} />}
      signOut={
        <form action={adminLogout}>
          <SignOutButton />
        </form>
      }
      nav={<AdminNav />}
    >
      {children}
    </AppShell>
  );
}
