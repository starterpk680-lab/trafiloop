import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Logo } from '@/components/site-chrome';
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
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              Super Admin
            </span>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <NotificationBell initial={unread} />
            <span className="hidden text-muted-foreground sm:inline">{session.user.name}</span>
            <form action={adminLogout}>
              <button type="submit" className="text-muted-foreground hover:text-foreground">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <AdminNav />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
