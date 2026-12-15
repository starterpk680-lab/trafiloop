import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatMoney } from '@trafiloop/shared';
import { Alert } from '@trafiloop/ui/components/alert';
import { ActionForm, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';
import { env } from '@/server/env';
import { formatDate, formatDateTime } from '@/server/format';
import { Section } from '../../../people-ui';
import { payByCard, reportBankTransfer } from '../../actions';

export const metadata: Metadata = { title: 'Invoice' };

const PAYMENT_STATUS = {
  pending: 'Waiting for confirmation',
  succeeded: 'Confirmed',
  failed: 'Not confirmed',
  refunded: 'Refunded',
} as const;

const PROVIDER = {
  stripe: 'Card',
  bank_transfer: 'Bank transfer',
  manual: 'Recorded by Trafiloop',
};

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { slug, id } = await params;
  const { paid } = await searchParams;
  const school = await requireSchool(slug, { billingPage: true, permission: 'billing.view' });
  const { tenant } = school;
  const tz = tenant.timezone;
  const invoice = await db().invoice.findFirst({
    where: { id, tenantId: tenant.id },
    include: { payments: { orderBy: { createdAt: 'desc' } }, plan: true },
  });
  if (!invoice) notFound();

  const e = env();
  const card = Boolean(e.STRIPE_SECRET_KEY && e.STRIPE_WEBHOOK_SECRET);
  const bank = e.BANK_TRANSFER_INSTRUCTIONS?.replaceAll('\\n', '\n');
  const canPay = invoice.status === 'open' && school.can('billing.manage');
  const pendingTransfer = invoice.payments.find(
    (p) => p.provider === 'bank_transfer' && p.status === 'pending',
  );
  const lines = (invoice.lineItems as { description?: string }[]) ?? [];
  const hidden = { slug: tenant.slug, invoiceId: invoice.id };

  return (
    <>
      <PageTitle
        title={`Invoice ${invoice.number}`}
        description={
          <Link href={`/${tenant.slug}/billing`} className="hover:underline">
            Back to billing
          </Link>
        }
      />
      <div className="grid gap-6">
        {paid === 'card' && invoice.status === 'open' && (
          <Alert tone="info">
            Thank you. Your card payment is being confirmed. This page shows Paid as soon as the
            card company tells us, usually within a minute.
          </Alert>
        )}
        {invoice.status === 'paid' && (
          <Alert tone="success">
            Paid on {formatDate(invoice.paidAt!, tz)}. Full access runs until{' '}
            {invoice.periodEnd ? formatDate(invoice.periodEnd, tz) : 'the end of the period'}.
          </Alert>
        )}
        {invoice.status === 'void' && (
          <Alert tone="info">
            This invoice was replaced or cancelled. Choose a plan again on the billing page if you
            still need one.
          </Alert>
        )}

        <Section title="Details">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Billed to</dt>
              <dd className="mt-1 font-medium">
                {tenant.profile?.legalName ?? tenant.displayName}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Issued</dt>
              <dd className="mt-1 font-medium">{formatDate(invoice.createdAt, tz)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">For</dt>
              <dd className="mt-1 font-medium">
                {lines.map((l) => l.description).join(', ') || invoice.plan?.name}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="mt-1 text-lg font-semibold">
                {formatMoney(invoice.amountMinor, invoice.currency)}
              </dd>
            </div>
            {invoice.dueAt && invoice.status === 'open' && (
              <div>
                <dt className="text-muted-foreground">Due</dt>
                <dd className="mt-1 font-medium">{formatDate(invoice.dueAt, tz)}</dd>
              </div>
            )}
          </dl>
        </Section>

        {canPay && card && (
          <Section
            title="Pay by card"
            description="You will go to Stripe's secure payment page. We never see or store your card number."
          >
            <ActionForm action={payByCard} submit="Pay by card" hidden={hidden}>
              {null}
            </ActionForm>
          </Section>
        )}

        {canPay && bank && (
          <Section
            title="Pay by bank transfer"
            description={`Transfer exactly ${formatMoney(invoice.amountMinor, invoice.currency)} and put ${invoice.number} in the payment reference.`}
          >
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-soft p-4 font-sans text-sm">
              {bank}
            </pre>
            {pendingTransfer ? (
              <p className="mt-4 text-sm">
                You told us about a transfer on {formatDateTime(pendingTransfer.createdAt, tz)}{' '}
                (reference {pendingTransfer.reference}). We will confirm it and email you.
              </p>
            ) : (
              <ActionForm
                action={reportBankTransfer}
                submit="I have made the transfer"
                hidden={hidden}
                className="mt-4 max-w-md space-y-4"
              >
                <TextField
                  name="reference"
                  label="Your bank's transaction reference"
                  hint="This helps us find your payment quickly."
                  required
                  maxLength={120}
                />
              </ActionForm>
            )}
          </Section>
        )}

        {canPay && !card && !bank && (
          <Alert tone="info">
            Online payment is being set up. Contact support to pay this invoice.
          </Alert>
        )}

        {invoice.payments.length > 0 && (
          <Section title="Payments">
            <ul className="divide-y text-sm">
              {invoice.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    {PROVIDER[p.provider as keyof typeof PROVIDER] ?? p.provider},{' '}
                    {formatDateTime(p.createdAt, tz)}
                    {p.reference && p.provider !== 'stripe' && (
                      <span className="text-muted-foreground"> · {p.reference}</span>
                    )}
                  </span>
                  <span>
                    {PAYMENT_STATUS[p.status]}
                    {p.failureReason && (
                      <span className="block text-xs text-muted-foreground">{p.failureReason}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </>
  );
}
