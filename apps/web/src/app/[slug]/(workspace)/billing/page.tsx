import type { Metadata } from 'next';
import { formatMoney } from '@trafiloop/shared';
import { EmptyState, PageTitle, SubscriptionBadge } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';
import { formatDate } from '@/server/format';
import { Section } from '../people-ui';

export const metadata: Metadata = { title: 'Billing' };

export default async function BillingPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { billingPage: true });
  const { tenant, subscription, access } = school;
  const tz = tenant.timezone;
  const invoices = await db().invoice.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <>
      <PageTitle
        title="Billing"
        description="Your plan, trial and invoices. Your data is kept whatever the state of your plan."
      />
      <div className="grid gap-6">
        <Section title="Your plan">
          {subscription ? (
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="mt-1 font-medium">{subscription.plan.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <SubscriptionBadge status={subscription.status} />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {access.phase === 'trial' ? 'Trial ends' : 'Access until'}
                </dt>
                <dd className="mt-1 font-medium">
                  {access.endsAt ? formatDate(access.endsAt, tz) : 'Not set'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">This workspace has no plan yet.</p>
          )}
        </Section>

        <Section title="Invoices">
          {invoices.length === 0 ? (
            <EmptyState>No invoices yet.</EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Number</th>
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium">Amount</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="py-2 pr-4 font-mono text-xs">{inv.number}</td>
                      <td className="py-2 pr-4">{formatDate(inv.createdAt, tz)}</td>
                      <td className="py-2 pr-4">{formatMoney(inv.amountMinor, inv.currency)}</td>
                      <td className="py-2 capitalize">{inv.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      </div>
    </>
  );
}
