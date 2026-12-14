import type { Metadata } from 'next';
import { formatMoney } from '@trafiloop/shared';
import { ActionForm, TextField } from '@/components/action-form';
import { EmptyState, PageTitle } from '@/components/page-ui';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { formatDateTime } from '@/server/format';
import { confirmTransfer, recordPaymentManually, rejectTransfer } from './actions';

export const metadata: Metadata = { title: 'Payments' };

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function PaymentsPage() {
  await requireAdmin();
  const [transfers, open, recent] = await Promise.all([
    db().payment.findMany({
      where: { provider: 'bank_transfer', status: 'pending' },
      orderBy: { createdAt: 'asc' },
      include: { invoice: true, tenant: true },
      take: 100,
    }),
    db().invoice.findMany({
      where: { status: 'open' },
      orderBy: { createdAt: 'desc' },
      include: { tenant: true },
      take: 100,
    }),
    db().payment.findMany({
      where: { status: { not: 'pending' } },
      orderBy: { updatedAt: 'desc' },
      include: { invoice: true, tenant: true },
      take: 50,
    }),
  ]);

  return (
    <>
      <PageTitle
        title="Payments"
        description="Confirm bank transfers, record payments made another way, and see what came in."
      />
      <div className="grid gap-6">
        <Panel title={`Bank transfers to confirm (${transfers.length})`}>
          {transfers.length === 0 ? (
            <EmptyState>Nothing to confirm.</EmptyState>
          ) : (
            <ul className="divide-y">
              {transfers.map((p) => (
                <li
                  key={p.id}
                  className="grid gap-3 py-4 lg:grid-cols-[1fr_auto_auto] lg:items-start"
                >
                  <div className="text-sm">
                    <span className="font-medium">{p.tenant.displayName}</span>
                    <p className="text-muted-foreground">
                      {p.invoice.number} · {formatMoney(p.amountMinor, p.currency)} · reference{' '}
                      <span className="font-mono">{p.reference}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Reported {formatDateTime(p.createdAt)}
                    </p>
                  </div>
                  <ActionForm
                    action={confirmTransfer}
                    submit="Money received"
                    hidden={{ paymentId: p.id }}
                    className="space-y-2"
                  >
                    {null}
                  </ActionForm>
                  <ActionForm
                    action={rejectTransfer}
                    submit="Not received"
                    submitVariant="outline"
                    hidden={{ paymentId: p.id }}
                    className="space-y-2"
                  >
                    <TextField name="reason" label="Reason the school sees" maxLength={500} />
                  </ActionForm>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={`Open invoices (${open.length})`}>
          {open.length === 0 ? (
            <EmptyState>No open invoices.</EmptyState>
          ) : (
            <ul className="divide-y">
              {open.map((inv) => (
                <li key={inv.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_auto] lg:items-end">
                  <div className="text-sm">
                    <span className="font-medium">{inv.tenant.displayName}</span>
                    <p className="text-muted-foreground">
                      {inv.number} · {formatMoney(inv.amountMinor, inv.currency)} · issued{' '}
                      {formatDateTime(inv.createdAt)}
                    </p>
                  </div>
                  <ActionForm
                    action={recordPaymentManually}
                    submit="Record payment"
                    submitVariant="outline"
                    hidden={{ invoiceId: inv.id }}
                    className="flex flex-wrap items-end gap-2"
                  >
                    <TextField
                      name="reference"
                      label="Receipt or cheque number"
                      required
                      maxLength={120}
                    />
                  </ActionForm>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent payments">
          {recent.length === 0 ? (
            <EmptyState>No payments yet.</EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4 font-medium">School</th>
                    <th className="py-2 pr-4 font-medium">Invoice</th>
                    <th className="py-2 pr-4 font-medium">Amount</th>
                    <th className="py-2 pr-4 font-medium">How</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recent.map((p) => (
                    <tr key={p.id} className="align-top">
                      <td className="py-2 pr-4">{p.tenant.displayName}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{p.invoice.number}</td>
                      <td className="py-2 pr-4">{formatMoney(p.amountMinor, p.currency)}</td>
                      <td className="py-2 pr-4">{p.provider.replace('_', ' ')}</td>
                      <td className="py-2 pr-4">
                        {p.status}
                        {p.failureReason && (
                          <span className="block text-xs text-destructive">{p.failureReason}</span>
                        )}
                      </td>
                      <td className="py-2">{formatDateTime(p.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
