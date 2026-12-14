import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, PageTitle, Stat, SubscriptionBadge } from '@/components/page-ui';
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

  return (
    <>
      <PageTitle
        title={`Welcome, ${firstName}`}
        description={`${tenant.name} · ${tenant.profile?.city ?? ''}${tenant.profile?.city ? ', ' : ''}${tenant.country}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Plan</p>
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

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Getting started</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {steps.filter((s) => s.done).length} of {steps.length} done
          </p>
          <ol className="mt-4 space-y-2 text-sm">
            {steps.map((step) => (
              <li key={step.label}>
                <Link
                  href={step.href}
                  className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-accent"
                >
                  <span
                    aria-hidden
                    className={`grid size-5 shrink-0 place-items-center rounded-full border text-[11px] ${
                      step.done ? 'border-primary bg-primary text-primary-foreground' : ''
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

        <section id="notifications" className="rounded-xl border bg-card p-5">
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
