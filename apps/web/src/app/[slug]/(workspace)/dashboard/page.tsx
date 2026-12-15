import type { Metadata } from 'next';
import Link from 'next/link';
import {
  EmptyState,
  HeroPanel,
  heroLinkClass,
  Stat,
  SubscriptionBadge,
} from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';
import { formatDate, formatDateTime } from '@/server/format';
import { markWorkspaceNotificationsRead } from '../workspace-actions';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'school.view' });
  const { tenant, subscription, access } = school;
  const tz = tenant.timezone;
  const [notifications, unread, students, staff] = await Promise.all([
    db().notification.findMany({
      where: { userId: school.session.userId, tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    db().notification.count({
      where: { userId: school.session.userId, tenantId: tenant.id, readAt: null },
    }),
    school.data.student.count({ where: { status: 'active' } }),
    school.data.staffMember.count({ where: { status: 'active' } }),
  ]);
  const base = `/${tenant.slug}`;
  const firstName = school.session.user.name.split(' ')[0];

  const steps = [
    {
      done: Boolean(tenant.profile?.phone && tenant.profile.addressLine),
      label: 'Check your institute details',
      href: `${base}/settings`,
      show: school.can('settings.view'),
    },
    {
      done: students > 0,
      label: 'Add your students and set each one’s fee',
      href: `${base}/students`,
      show: school.can('students.view'),
    },
    {
      done: staff > 0,
      label: 'Add your staff and their salaries',
      href: `${base}/staff`,
      show: school.can('staff.view'),
    },
    {
      done: subscription?.status === 'active',
      label: 'Choose a plan before your trial ends',
      href: `${base}/billing`,
      show: school.can('billing.view'),
    },
  ].filter((s) => s.show);
  const doneCount = steps.filter((s) => s.done).length;
  const quickLinks = [
    { href: `${base}/students/new`, label: 'Add a student', show: school.can('students.manage') },
    { href: `${base}/staff/new`, label: 'Add staff', show: school.can('staff.manage') },
    { href: `${base}/billing`, label: 'Billing', show: school.can('billing.view') },
  ].filter((l) => l.show);

  return (
    <>
      <HeroPanel
        kicker="Dashboard"
        title="Welcome,"
        highlight={firstName}
        description={`${tenant.name} · ${tenant.profile?.city ?? ''}${tenant.profile?.city ? ', ' : ''}${tenant.country}`}
      >
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href} className={heroLinkClass}>
            {link.label}
          </Link>
        ))}
      </HeroPanel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface surface-hover relative overflow-hidden p-5">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-cyan to-brand-blue"
          />
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Plan</p>
          <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
            {subscription?.plan.name ?? 'None'}
            {subscription && <SubscriptionBadge status={subscription.status} />}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {access.endsAt
              ? `${access.phase === 'paid' ? 'Paid until' : 'Full access until'} ${formatDate(access.endsAt, tz)}`
              : 'Choose a plan on the billing page'}
          </p>
        </div>
        <Stat
          label={access.phase === 'trial' ? 'Trial days left' : 'Days left in period'}
          value={access.daysLeft ?? '–'}
          tone={access.daysLeft !== null && access.daysLeft <= 3 ? 'warning' : undefined}
        />
        <Stat label="Active students" value={students} />
        <Stat label="Active staff" value={staff} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="surface p-5">
          <h2 className="font-semibold">Getting started</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {doneCount} of {steps.length} done
          </p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={doneCount}
            aria-label="Getting started progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan transition-[width] duration-700"
              style={{ width: `${steps.length ? (doneCount / steps.length) * 100 : 0}%` }}
            />
          </div>
          <ol className="mt-4 space-y-2 text-sm">
            {steps.map((step) => (
              <li key={step.label}>
                <Link
                  href={step.href}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-brand-blue/5"
                >
                  <span
                    aria-hidden
                    className={`grid size-6 shrink-0 place-items-center rounded-full border text-[11px] ${
                      step.done
                        ? 'border-transparent bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-sm shadow-brand-blue/30'
                        : 'border-slate-300'
                    }`}
                  >
                    {step.done ? '✓' : ''}
                  </span>
                  <span className={step.done ? 'text-muted-foreground line-through' : ''}>
                    {step.label}
                  </span>
                  <span className="sr-only">{step.done ? '(done)' : '(to do)'}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="notifications" className="surface p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Notifications</h2>
            {unread > 0 && (
              <form action={markWorkspaceNotificationsRead}>
                <input type="hidden" name="slug" value={tenant.slug} />
                <button type="submit" className="text-sm text-primary hover:underline">
                  Mark {unread} as read
                </button>
              </form>
            )}
          </div>
          {notifications.length === 0 ? (
            <div className="mt-4">
              <EmptyState>No notifications yet.</EmptyState>
            </div>
          ) : (
            <ul className="mt-4 divide-y text-sm">
              {notifications.map((n) => (
                <li key={n.id} className="py-3">
                  <p className={n.readAt ? 'text-muted-foreground' : 'font-medium'}>
                    {n.link ? (
                      <Link href={n.link} className="hover:underline">
                        {n.title}
                      </Link>
                    ) : (
                      n.title
                    )}
                  </p>
                  {n.body && <p className="mt-0.5 text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(n.createdAt, tz)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
