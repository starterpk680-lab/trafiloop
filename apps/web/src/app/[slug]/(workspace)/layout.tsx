import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Logo } from '@/components/site-chrome';
import { requireSchool } from '@/server/auth/school';
import { schoolLogout } from '../actions';
import { AccessBanner } from './access-banner';
import { WorkspaceNav, type NavItem } from './nav';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false } };

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const school = await requireSchool(slug, { billingPage: true });
  const base = `/${school.tenant.slug}`;
  const locked = school.access.level === 'billing_only';
  const items: NavItem[] = locked
    ? []
    : [
        { key: 'dashboard', href: `${base}/dashboard`, label: 'Dashboard' },
        ...(school.can('students.view')
          ? [{ key: 'students' as const, href: `${base}/students`, label: 'Students and fees' }]
          : []),
        ...(school.can('staff.view')
          ? [{ key: 'staff' as const, href: `${base}/staff`, label: 'Staff and salaries' }]
          : []),
        ...(school.can('members.view')
          ? [{ key: 'team' as const, href: `${base}/team`, label: 'Team and access' }]
          : []),
        ...(school.can('settings.view')
          ? [{ key: 'settings' as const, href: `${base}/settings`, label: 'Settings' }]
          : []),
      ];
  if (school.can('billing.view') || locked) {
    items.push({ key: 'billing', href: `${base}/billing`, label: 'Billing' });
  }

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="shrink-0" />
            <span className="truncate rounded bg-muted px-2 py-0.5 text-sm font-medium">
              {school.tenant.displayName}
            </span>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              {school.session.user.name} · {school.roleName}
            </span>
            <form action={schoolLogout}>
              <input type="hidden" name="slug" value={school.tenant.slug} />
              <button type="submit" className="text-muted-foreground hover:text-foreground">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <AccessBanner
        access={school.access}
        slug={school.tenant.slug}
        timeZone={school.tenant.timezone}
        canPay={school.can('billing.manage')}
      />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <WorkspaceNav items={items} />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
