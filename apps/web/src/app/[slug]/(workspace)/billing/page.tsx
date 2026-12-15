import type { Metadata } from 'next';
import Link from 'next/link';
import { formatMoney } from '@trafiloop/shared';
import { ActionForm } from '@/components/action-form';
import { EmptyState, PageTitle, SubscriptionBadge } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';
import { env } from '@/server/env';
import { formatDate } from '@/server/format';
import { planCatalog } from '@/server/services/billing';
import { Section } from '../people-ui';
import { choosePlan } from './actions';

export const metadata: Metadata = { title: 'Billing' };

const STATUS_LABEL = {
  draft: 'Draft',
  open: 'Waiting for payment',
  paid: 'Paid',
  void: 'Cancelled',
  uncollectible: 'Not collected',
} as const;

function limitText(value: number | null, noun: string) {
  return value === null ? `Unlimited ${noun}` : `Up to ${value.toLocaleString('en')} ${noun}`;
}

export default async function BillingPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { billingPage: true });
  const { tenant, subscription, access } = school;
  const tz = tenant.timezone;
  const canManage = school.can('billing.manage');
  const [invoices, plans] = await Promise.all([
    db().invoice.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    planCatalog(db(), tenant.currency),
  ]);
  const purchasable = plans.filter((p) => p.monthly || p.yearly);
  const custom = plans.filter((p) => !p.monthly && !p.yearly);
  const e = env();
  const anyMethod = Boolean(
    e.BANK_TRANSFER_INSTRUCTIONS || (e.STRIPE_SECRET_KEY && e.STRIPE_WEBHOOK_SECRET),
  );
  const base = `/${tenant.slug}`;
  const openInvoices = invoices.filter((i) => i.status === 'open');

  return (
    <>
      <PageTitle
        title="Billing"
        description="Your plan, trial and invoices. Your school's data is kept safe whatever the state of your plan."
      />
      <div className="grid gap-6">
        <Section title="Your plan">
          {subscription ? (
            <dl className="grid gap-4 text-sm sm:grid-cols-4">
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
                  {access.phase === 'trial' ? 'Trial ends' : 'Full access until'}
                </dt>
                <dd className="mt-1 font-medium">
                  {access.endsAt ? formatDate(access.endsAt, tz) : 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Billed in</dt>
                <dd className="mt-1 font-medium">{tenant.currency}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">This workspace has no plan yet.</p>
          )}
        </Section>

        {openInvoices.length > 0 && (
          <Section title="Waiting for payment">
            <ul className="divide-y text-sm">
              {openInvoices.map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                  <span>
                    <span className="font-mono text-xs">{inv.number}</span>
                    <span className="ml-3">{formatMoney(inv.amountMinor, inv.currency)}</span>
                  </span>
                  <Link
                    href={`${base}/billing/invoices/${inv.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    Pay this invoice
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section
          title="Plans"
          description={
            access.phase === 'trial'
              ? 'Choose a plan any time during your trial. Paid time starts when your payment is confirmed.'
              : 'Paying for a plan restores full access as soon as the payment is confirmed. If you are already paid up, the new period starts when the current one ends.'
          }
        >
          {purchasable.length === 0 ? (
            <EmptyState>
              Prices in {tenant.currency} are not published yet. Contact support to choose a plan.
            </EmptyState>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {purchasable.map((plan) => (
                <div key={plan.id} className="flex flex-col rounded-lg border p-4">
                  <h3 className="font-semibold">{plan.name}</h3>
                  {plan.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                  )}
                  <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                    <li>{limitText(plan.studentLimit, 'students')}</li>
                    <li>{limitText(plan.staffLimit, 'staff')}</li>
                  </ul>
                  <div className="mt-4 grid flex-1 content-end gap-3">
                    {(['monthly', 'yearly'] as const).map((interval) => {
                      const price = plan[interval];
                      if (!price) return null;
                      return (
                        <div
                          key={interval}
                          className="flex items-center justify-between gap-3 rounded-xl bg-slate-soft px-3 py-2"
                        >
                          <span className="text-sm">
                            <span className="font-semibold">
                              {formatMoney(price.amountMinor, price.currency)}
                            </span>{' '}
                            {interval === 'monthly' ? 'per month' : 'per year'}
                          </span>
                          {canManage && anyMethod && (
                            <ActionForm
                              action={choosePlan}
                              submit="Choose"
                              className="contents"
                              hidden={{ slug: tenant.slug, planId: plan.id, interval }}
                            >
                              {null}
                            </ActionForm>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          {custom.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              {custom.map((p) => p.name).join(', ')}: priced for your institute. Contact support to
              talk it through.
            </p>
          )}
          {!anyMethod && purchasable.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              Online payment is being set up. Contact support to pay for a plan.
            </p>
          )}
          {!canManage && (
            <p className="mt-4 text-sm text-muted-foreground">
              Only the school&apos;s owner or accountant can choose a plan.
            </p>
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
                      <td className="py-2 pr-4">
                        <Link
                          href={`${base}/billing/invoices/${inv.id}`}
                          className="font-mono text-xs text-primary hover:underline"
                        >
                          {inv.number}
                        </Link>
                      </td>
                      <td className="py-2 pr-4">{formatDate(inv.createdAt, tz)}</td>
                      <td className="py-2 pr-4">{formatMoney(inv.amountMinor, inv.currency)}</td>
                      <td className="py-2">{STATUS_LABEL[inv.status]}</td>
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
