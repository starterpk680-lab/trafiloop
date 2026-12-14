import { countryName } from '@trafiloop/shared';
import Link from 'next/link';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { daysLeft, formatDate } from '@/server/format';
import { trialMonitor } from '@/server/services/admin-queries';
import { EmptyState, PageTitle, SubscriptionBadge } from '../ui';

export const metadata = { title: 'Trials and subscriptions' };

const TABS = [
  { key: 'trialing', label: 'In trial' },
  { key: 'grace', label: 'Grace period' },
  { key: 'expired', label: 'Expired' },
  { key: 'active', label: 'Paid' },
  { key: 'all', label: 'All' },
] as const;
type Tab = (typeof TABS)[number]['key'];

export default async function TrialsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const requested = (await searchParams).status;
  const status: Tab = TABS.some((t) => t.key === requested) ? (requested as Tab) : 'trialing';
  const rows = await trialMonitor(db(), status);
  const now = new Date();

  return (
    <>
      <PageTitle
        title="Trials and subscriptions"
        description="Watch trials as they run out, and see who is in grace, expired or paying."
      />
      <div className="mb-4 flex gap-1 overflow-x-auto border-b">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`?status=${t.key}`}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm ${
              status === t.key
                ? 'border-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState>Nothing here right now.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">School</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Trial ends</th>
                <th className="px-4 py-3 font-medium">Days left</th>
                <th className="px-4 py-3 font-medium">Paid until</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((s) => {
                const reg = s.tenant.registrations[0];
                const left = s.trialEndAt ? daysLeft(s.trialEndAt, now) : null;
                return (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      {reg ? (
                        <Link
                          href={`/admin/schools/${reg.id}`}
                          className="font-medium hover:underline"
                        >
                          {s.tenant.displayName}
                        </Link>
                      ) : (
                        s.tenant.displayName
                      )}
                      <p className="text-xs text-muted-foreground">
                        /{s.tenant.slug} · {countryName(s.tenant.country)}
                      </p>
                    </td>
                    <td className="px-4 py-3">{s.plan.name}</td>
                    <td className="px-4 py-3">
                      <SubscriptionBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3">
                      {s.trialEndAt ? formatDate(s.trialEndAt, s.tenant.timezone) : '-'}
                    </td>
                    <td
                      className={`px-4 py-3 tabular-nums ${s.status === 'trialing' && left !== null && left <= 3 ? 'font-semibold text-amber-600' : ''}`}
                    >
                      {s.status === 'trialing' && left !== null ? left : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {s.currentPeriodEnd ? formatDate(s.currentPeriodEnd, s.tenant.timezone) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
