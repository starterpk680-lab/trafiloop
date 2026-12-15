import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShell, SignOutButton } from '@/components/app-shell';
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
    <AppShell
      badge={
        <span className="truncate rounded-full border border-brand-blue/15 bg-brand-blue/5 px-3 py-1 text-sm font-semibold text-brand-blue">
          {school.tenant.displayName}
        </span>
      }
      userName={school.session.user.name}
      userRole={school.roleName}
      signOut={
        <form action={schoolLogout}>
          <input type="hidden" name="slug" value={school.tenant.slug} />
          <SignOutButton />
        </form>
      }
      banner={
        <AccessBanner
          access={school.access}
          slug={school.tenant.slug}
          timeZone={school.tenant.timezone}
          canPay={school.can('billing.manage')}
        />
      }
      nav={<WorkspaceNav items={items} />}
    >
      {children}
    </AppShell>
  );
}
