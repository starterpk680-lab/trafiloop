'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionState } from '@/components/action-form';
import { failure, formValues, schoolAction } from '@/server/auth/school-action';
import { db } from '@/server/db';
import { appUrl, env } from '@/server/env';
import { createCheckoutSession } from '@/server/payments/stripe';
import { BillingError, openInvoice, submitBankTransfer } from '@/server/services/billing';

const OPTS = { billingPage: true } as const;

export async function choosePlan(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'billing.manage', OPTS);
  const values = formValues(form);
  const interval = values['interval'] === 'yearly' ? 'yearly' : 'monthly';
  let invoiceId: string;
  try {
    const invoice = await openInvoice(
      db(),
      { tenantId: school.tenant.id, planId: values['planId'] ?? '', interval },
      actor,
    );
    invoiceId = invoice.id;
  } catch (error) {
    return failure(error);
  }
  redirect(`/${school.tenant.slug}/billing/invoices/${invoiceId}`);
}

export async function payByCard(form: FormData): Promise<ActionState> {
  const { school } = await schoolAction(form, 'billing.manage', OPTS);
  const { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } = env();
  if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET)
    return { error: 'Card payments are not available yet.' };
  const invoice = await db().invoice.findFirst({
    where: { id: String(form.get('invoiceId') ?? ''), tenantId: school.tenant.id },
    include: { plan: true },
  });
  if (!invoice || invoice.status !== 'open') return failure(new BillingError('not_open'));
  const base = `${appUrl()}/${school.tenant.slug}/billing/invoices/${invoice.id}`;
  let url: string;
  try {
    const session = await createCheckoutSession({
      secretKey: STRIPE_SECRET_KEY,
      invoiceId: invoice.id,
      invoiceNumber: invoice.number,
      tenantId: school.tenant.id,
      description: `${invoice.plan?.name ?? 'Trafiloop'} plan, ${school.tenant.displayName} (${invoice.number})`,
      currency: invoice.currency,
      amountMinor: invoice.amountMinor,
      customerEmail: school.session.user.email,
      successUrl: `${base}?paid=card`,
      cancelUrl: base,
    });
    url = session.url;
  } catch (error) {
    console.error('Stripe checkout failed', error);
    return { error: 'The card payment page could not be opened. Please try again in a moment.' };
  }
  redirect(url);
}

export async function reportBankTransfer(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'billing.manage', OPTS);
  if (!env().BANK_TRANSFER_INSTRUCTIONS) return { error: 'Bank transfer is not available.' };
  const values = formValues(form);
  try {
    await submitBankTransfer(
      db(),
      {
        tenantId: school.tenant.id,
        invoiceId: values['invoiceId'] ?? '',
        reference: values['reference'] ?? '',
      },
      actor,
    );
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/billing`, 'layout');
  return {
    success: 'Thank you. We will confirm your transfer and email you when access is restored.',
  };
}
