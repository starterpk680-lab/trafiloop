import { countryName } from '@trafiloop/shared';
import Link from 'next/link';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { formatDateTime } from '@/server/format';
import { dashboardStats, listSchools } from '@/server/services/admin-queries';
import { markNotificationsRead } from './schools/actions';
import { EmptyState, HeroPanel, heroLinkClass, Stat } from './ui';

export const metadata = { title: 'Overview' };

export default async function AdminHome() {
  const session = await requireAdmin();
  const [stats, queue, notifications] = await Promise.all([
    dashboardStats(db()),
    listSchools(db(), { view: 'pending', sort: 'oldest', page: 1, pageSize: 5 }),
    db().notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <>
      <HeroPanel
        kicker="Super Admin"
        title="Platform"
        highlight="overview"
        description="Applications, trials and subscriptions across the platform."
      >
        <Link href="/admin/schools?view=pending&sort=oldest" className={heroLinkClass}>
          Review applications
        </Link>
        <Link href="/admin/payments" className={heroLinkClass}>
          Payments
        </Link>
      </HeroPanel>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Waiting for review"
          value={stats.pending}
          tone={stats.pending ? 'warning' : undefined}
          hint={`${stats.infoRequested} waiting for information`}
        />
        <Stat
          label="Active trials"
          value={stats.trialing}
          hint={`${stats.expiringSoon} end within 3 days`}
        />
        <Stat label="Paying schools" value={stats.paying} />
        <Stat
          label="Expired or in grace"
          value={stats.expired}
          tone={stats.expired ? 'danger' : undefined}
        />
        <Stat label="Approved in total" value={stats.approved} />
        <Stat label="Rejected" value={stats.rejected} />
        <Stat label="Email not yet confirmed" value={stats.unverified} />
        <Stat label="New applications this week" value={stats.newThisWeek} />
      </div>

      <section className="mt-8 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="surface">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-semibold">Oldest applications waiting</h2>
            <Link
              href="/admin/schools?view=pending&sort=oldest"
              className="text-sm text-primary hover:underline"
            >
              See all
            </Link>
          </div>
          {queue.rows.length === 0 ? (
            <div className="p-5">
              <EmptyState>
                No applications are waiting. New ones appear here once the applicant confirms their
                email.
              </EmptyState>
            </div>
          ) : (
            <ul className="divide-y">
              {queue.rows.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/schools/${r.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-accent/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{r.schoolName}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {r.city}, {countryName(r.country)} · {r.studentCount} students
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDateTime(r.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div id="notifications" className="scroll-mt-20 surface">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-semibold">Notifications</h2>
            {unread > 0 && (
              <form action={markNotificationsRead}>
                <button type="submit" className="text-sm text-primary hover:underline">
                  Mark all read
                </button>
              </form>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <ul className="divide-y">
              {notifications.map((n) => (
                <li key={n.id} className="px-5 py-3">
                  <Link href={n.link ?? '/admin'} className="block hover:underline">
                    <span className={n.readAt ? 'text-muted-foreground' : 'font-medium'}>
                      {n.title}
                    </span>
                  </Link>
                  {n.body && <p className="text-sm text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
