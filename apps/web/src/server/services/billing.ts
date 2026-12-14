import { Prisma, type BillingInterval, type Invoice, type PrismaClient } from '@trafiloop/db';
import { formatMoney } from '@trafiloop/shared';
import { formatDate } from '../format';
import { queueEmail } from '../mail/outbox';
import { audit, notify, type RequestContext } from '../messages';
import { schoolOwner } from './subscription';

type Tx = Prisma.TransactionClient;

export type BillingProblem =
  'no_price' | 'not_found' | 'not_open' | 'bad_reference' | 'already_submitted';

export class BillingError extends Error {
  constructor(readonly problem: BillingProblem) {
    super(problem);
  }
}

export const BILLING_MESSAGES: Record<BillingProblem, string> = {
  no_price: 'This plan has no price in your currency yet. Please contact support.',
  not_found: 'That invoice could not be found.',
  not_open: 'That invoice is already paid or cancelled.',
  bad_reference: 'Enter the reference your bank gave you, between 4 and 120 characters.',
  already_submitted: 'We already have this transfer and will confirm it soon.',
};

const INVOICE_DUE_DAYS = 7;

/** The plans a school can buy, with their prices in the school's currency. */
export async function planCatalog(db: PrismaClient, currency: string) {
  const plans = await db.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: { prices: { where: { currency, isActive: true } } },
  });
  return plans.map((plan) => ({
    ...plan,
    monthly: plan.prices.find((p) => p.interval === 'monthly') ?? null,
    yearly: plan.prices.find((p) => p.interval === 'yearly') ?? null,
  }));
}

/**
 * Next number in a named counter, e.g. INV-2026-000042. One statement both
 * adds the row and counts up, so two invoices made at once never share a number.
 */
export async function nextNumber(tx: Tx, name: string, prefix: string, now: Date) {
  await tx.$executeRaw`
    INSERT INTO number_sequences (name, value) VALUES (${name}, LAST_INSERT_ID(1))
    ON DUPLICATE KEY UPDATE value = LAST_INSERT_ID(value + 1)`;
  const [row] = await tx.$queryRaw<{ v: bigint | number }[]>`SELECT LAST_INSERT_ID() AS v`;
  return `${prefix}-${now.getUTCFullYear()}-${String(Number(row?.v ?? 0)).padStart(6, '0')}`;
}

export function addInterval(from: Date, interval: BillingInterval): Date {
  const end = new Date(from);
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + (interval === 'yearly' ? 12 : 1));
  const lastDay = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(day, lastDay));
  return end;
}

interface Actor extends RequestContext {
  userId?: string | null;
}

/**
 * Opens an invoice for a plan and billing period, at today's price in the
 * school's currency. Choosing the same plan again returns the same open
 * invoice, unless its price has changed since.
 */
export async function openInvoice(
  db: PrismaClient,
  input: { tenantId: string; planId: string; interval: BillingInterval; now?: Date },
  actor: Actor = {},
): Promise<Invoice> {
  const now = input.now ?? new Date();
  const tenant = await db.tenant.findUniqueOrThrow({ where: { id: input.tenantId } });
  const price = await db.planPrice.findFirst({
    where: {
      planId: input.planId,
      currency: tenant.currency,
      interval: input.interval,
      isActive: true,
      plan: { isActive: true },
    },
    include: { plan: true },
  });
  if (!price) throw new BillingError('no_price');

  const openKey = `${tenant.id}:${price.planId}:${input.interval}`;
  const existing = await db.invoice.findUnique({ where: { openKey } });
  if (
    existing &&
    existing.amountMinor === price.amountMinor &&
    existing.currency === price.currency
  )
    return existing;

  const subscription = await db.subscription.findFirst({
    where: { tenantId: tenant.id },
    orderBy: [{ openTenantId: 'desc' }, { createdAt: 'desc' }],
  });

  try {
    return await db.$transaction(async (tx) => {
      if (existing) {
        await tx.invoice.updateMany({
          where: { id: existing.id, status: 'open' },
          data: { status: 'void', openKey: null },
        });
      }
      const number = await nextNumber(tx, 'invoice', 'INV', now);
      const label = `${price.plan.name} plan, ${input.interval === 'yearly' ? '12 months' : '1 month'}`;
      const invoice = await tx.invoice.create({
        data: {
          tenantId: tenant.id,
          subscriptionId: subscription?.id ?? null,
          number,
          status: 'open',
          currency: price.currency,
          amountMinor: price.amountMinor,
          dueAt: new Date(now.getTime() + INVOICE_DUE_DAYS * 86_400_000),
          planId: price.planId,
          interval: input.interval,
          openKey,
          lineItems: [
            { description: label, quantity: 1, amountMinor: price.amountMinor.toString() },
          ],
          createdAt: now,
        },
      });
      await audit(
        tx,
        {
          actorUserId: actor.userId ?? null,
          tenantId: tenant.id,
          action: 'invoice.created',
          entityType: 'invoice',
          entityId: invoice.id,
          after: { number, amountMinor: invoice.amountMinor, currency: invoice.currency, label },
        },
        actor,
      );
      return invoice;
    });
  } catch (error) {
    // Two clicks at once: the other one made the invoice.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const made = await db.invoice.findUnique({ where: { openKey } });
      if (made) return made;
    }
    throw error;
  }
}

/** A school says it has paid an invoice by bank transfer. A Super Admin confirms it later. */
export async function submitBankTransfer(
  db: PrismaClient,
  input: { tenantId: string; invoiceId: string; reference: string },
  actor: Actor = {},
) {
  const reference = input.reference.trim().replace(/\s+/g, ' ');
  if (reference.length < 4 || reference.length > 120) throw new BillingError('bad_reference');
  const invoice = await db.invoice.findFirst({
    where: { id: input.invoiceId, tenantId: input.tenantId },
    include: { tenant: true },
  });
  if (!invoice) throw new BillingError('not_found');
  if (invoice.status !== 'open') throw new BillingError('not_open');

  const providerPaymentId = `${invoice.id}:${reference.toLowerCase()}`.slice(0, 200);
  try {
    const payment = await db.payment.create({
      data: {
        tenantId: invoice.tenantId,
        invoiceId: invoice.id,
        provider: 'bank_transfer',
        providerPaymentId,
        status: 'pending',
        currency: invoice.currency,
        amountMinor: invoice.amountMinor,
        reference,
      },
    });
    const admins = await db.user.findMany({
      where: { isPlatformAdmin: true, accountStatus: 'active' },
      select: { id: true },
    });
    for (const admin of admins) {
      await notify(db, {
        userId: admin.id,
        dedupeKey: `bank-transfer:${payment.id}:${admin.id}`,
        type: 'payment.bank_transfer_submitted',
        title: `Bank transfer to confirm: ${invoice.tenant.displayName}`,
        body: `${formatMoney(invoice.amountMinor, invoice.currency)} for ${invoice.number}, reference ${reference}.`,
        link: '/admin/payments',
      });
    }
    await audit(
      db,
      {
        actorUserId: actor.userId ?? null,
        tenantId: invoice.tenantId,
        action: 'payment.bank_transfer_submitted',
        entityType: 'payment',
        entityId: payment.id,
        after: { invoice: invoice.number, reference },
      },
      actor,
    );
    return payment;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
      throw new BillingError('already_submitted');
    throw error;
  }
}

export interface PaymentInput {
  invoiceId: string;
  provider: string;
  providerPaymentId: string;
  amountMinor: bigint;
  currency: string;
  reference?: string | null;
  confirmedById?: string | null;
  appUrl: string;
  now?: Date;
}

export type PaymentOutcome =
  | { status: 'applied'; periodEnd: Date }
  | { status: 'already_applied' }
  | { status: 'rejected'; reason: string };

/**
 * Records a confirmed payment and restores full access. It is safe to call
 * more than once for the same payment (a webhook retried, a double click):
 * only the first call extends the subscription.
 */
export async function recordPayment(
  db: PrismaClient,
  input: PaymentInput,
  ctx: RequestContext = {},
): Promise<PaymentOutcome> {
  const now = input.now ?? new Date();
  const currency = input.currency.toUpperCase();
  const paymentKey = {
    provider_providerPaymentId: {
      provider: input.provider,
      providerPaymentId: input.providerPaymentId,
    },
  };

  const outcome = await db.$transaction(
    async (tx): Promise<PaymentOutcome & { notice?: () => Promise<void> }> => {
      // Lock the invoice row so two confirmations of one invoice run one after the other.
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM invoices WHERE id = ${input.invoiceId} FOR UPDATE`;
      if (locked.length === 0) return { status: 'rejected', reason: 'Invoice not found.' };
      const invoice = await tx.invoice.findUniqueOrThrow({
        where: { id: input.invoiceId },
        include: { tenant: true },
      });
      const previous = await tx.payment.findUnique({ where: paymentKey });
      if (previous?.status === 'succeeded') return { status: 'already_applied' };

      const fail = async (reason: string): Promise<PaymentOutcome> => {
        await tx.payment.upsert({
          where: paymentKey,
          create: {
            tenantId: invoice.tenantId,
            invoiceId: invoice.id,
            provider: input.provider,
            providerPaymentId: input.providerPaymentId,
            status: 'failed',
            currency,
            amountMinor: input.amountMinor,
            reference: input.reference ?? null,
            failureReason: reason,
          },
          update: { status: 'failed', failureReason: reason },
        });
        return { status: 'rejected', reason };
      };

      if (invoice.status === 'paid')
        return fail('The invoice was already paid by another payment. Refund this one.');
      if (invoice.status !== 'open') return fail(`The invoice is ${invoice.status}.`);
      if (currency !== invoice.currency || input.amountMinor !== invoice.amountMinor)
        return fail(
          `Paid ${formatMoney(input.amountMinor, currency)}, but the invoice is for ${formatMoney(invoice.amountMinor, invoice.currency)}.`,
        );

      const payment = await tx.payment.upsert({
        where: paymentKey,
        create: {
          tenantId: invoice.tenantId,
          invoiceId: invoice.id,
          provider: input.provider,
          providerPaymentId: input.providerPaymentId,
          status: 'succeeded',
          currency,
          amountMinor: input.amountMinor,
          reference: input.reference ?? null,
          confirmedById: input.confirmedById ?? null,
          confirmedAt: now,
        },
        update: {
          status: 'succeeded',
          failureReason: null,
          confirmedById: input.confirmedById ?? null,
          confirmedAt: now,
        },
      });

      // Extend the open subscription, or reopen the latest one.
      const subscription = await tx.subscription.findFirst({
        where: { tenantId: invoice.tenantId },
        orderBy: [{ openTenantId: 'desc' }, { createdAt: 'desc' }],
      });
      const interval = invoice.interval ?? 'monthly';
      const stillPaid =
        subscription?.status === 'active' &&
        subscription.currentPeriodEnd !== null &&
        subscription.currentPeriodEnd > now;
      const start = stillPaid ? subscription.currentPeriodEnd! : now;
      const end = addInterval(start, interval);
      const planId = invoice.planId ?? subscription?.planId;
      if (!planId) return fail('The invoice has no plan.');

      const data = {
        planId,
        status: 'active' as const,
        billingInterval: interval,
        currency: invoice.currency,
        currentPeriodStart: start,
        currentPeriodEnd: end,
        graceEndAt: null,
        cancelledAt: null,
        provider: input.provider,
        openTenantId: invoice.tenantId,
      };
      let subscriptionId: string;
      if (subscription) {
        const converts = ['pending_activation', 'active', 'expired'].includes(
          subscription.trialStatus,
        );
        await tx.subscription.update({
          where: { id: subscription.id },
          data: { ...data, ...(converts ? { trialStatus: 'converted_to_paid' as const } : {}) },
        });
        subscriptionId = subscription.id;
      } else {
        const made = await tx.subscription.create({
          data: { tenantId: invoice.tenantId, trialStatus: 'converted_to_paid', ...data },
        });
        subscriptionId = made.id;
      }

      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'paid',
          paidAt: now,
          openKey: null,
          subscriptionId,
          periodStart: start,
          periodEnd: end,
        },
      });
      // Other open invoices for the same school are now out of date.
      await tx.invoice.updateMany({
        where: { tenantId: invoice.tenantId, status: 'open', id: { not: invoice.id } },
        data: { status: 'void', openKey: null },
      });
      await tx.subscriptionEvent.upsert({
        where: { idempotencyKey: `payment:${payment.id}` },
        create: {
          tenantId: invoice.tenantId,
          subscriptionId,
          eventType: 'payment.succeeded',
          eventData: {
            invoice: invoice.number,
            amountMinor: invoice.amountMinor.toString(),
            currency: invoice.currency,
            periodEnd: end.toISOString(),
          },
          idempotencyKey: `payment:${payment.id}`,
        },
        update: {},
      });
      await audit(
        tx,
        {
          actorUserId: input.confirmedById ?? null,
          tenantId: invoice.tenantId,
          action: 'payment.succeeded',
          entityType: 'payment',
          entityId: payment.id,
          after: {
            invoice: invoice.number,
            provider: input.provider,
            amountMinor: invoice.amountMinor,
            currency: invoice.currency,
            periodEnd: end,
          },
        },
        ctx,
      );

      const tenant = invoice.tenant;
      const notice = async () => {
        const owner = await schoolOwner(db, tenant.id);
        if (!owner) return;
        const key = `payment-received:${payment.id}`;
        const amount = formatMoney(invoice.amountMinor, invoice.currency);
        const periodEnd = formatDate(end, tenant.timezone);
        await queueEmail(db, {
          dedupeKey: key,
          template: 'payment_received',
          to: owner.email,
          tenantId: tenant.id,
          data: {
            name: owner.name,
            schoolName: tenant.displayName,
            amount,
            invoiceNumber: invoice.number,
            periodEnd,
            billingUrl: `${input.appUrl}/${tenant.slug}/billing`,
          },
        });
        await notify(db, {
          userId: owner.id,
          tenantId: tenant.id,
          dedupeKey: key,
          type: 'payment.received',
          title: 'Payment received',
          body: `${amount} for ${invoice.number}. Your plan runs until ${periodEnd}.`,
          link: `/${tenant.slug}/billing`,
        });
      };
      return { status: 'applied', periodEnd: end, notice };
    },
    { timeout: 30_000 },
  );

  if (outcome.status === 'applied') {
    await outcome.notice?.();
    return { status: 'applied', periodEnd: outcome.periodEnd };
  }
  return outcome;
}

/** A Super Admin confirms a bank transfer a school reported. */
export async function confirmBankTransfer(
  db: PrismaClient,
  input: { paymentId: string; adminId: string; appUrl: string; now?: Date },
  ctx: RequestContext = {},
): Promise<PaymentOutcome> {
  const payment = await db.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment || payment.provider !== 'bank_transfer') throw new BillingError('not_found');
  if (payment.status === 'succeeded') return { status: 'already_applied' };
  return recordPayment(
    db,
    {
      invoiceId: payment.invoiceId,
      provider: payment.provider,
      providerPaymentId: payment.providerPaymentId,
      amountMinor: payment.amountMinor,
      currency: payment.currency,
      reference: payment.reference,
      confirmedById: input.adminId,
      appUrl: input.appUrl,
      now: input.now,
    },
    ctx,
  );
}

/** A Super Admin says a reported bank transfer never arrived. */
export async function rejectBankTransfer(
  db: PrismaClient,
  input: { paymentId: string; adminId: string; reason: string },
  ctx: RequestContext = {},
) {
  const reason = input.reason.trim().slice(0, 500) || 'The transfer could not be found.';
  const payment = await db.payment.findUnique({
    where: { id: input.paymentId },
    include: { invoice: true, tenant: true },
  });
  if (!payment || payment.provider !== 'bank_transfer') throw new BillingError('not_found');
  const moved = await db.payment.updateMany({
    where: { id: payment.id, status: 'pending' },
    data: { status: 'failed', failureReason: reason, confirmedById: input.adminId },
  });
  if (moved.count === 0) return false;
  await audit(
    db,
    {
      actorUserId: input.adminId,
      tenantId: payment.tenantId,
      action: 'payment.bank_transfer_rejected',
      entityType: 'payment',
      entityId: payment.id,
      metadata: { reason },
    },
    ctx,
  );
  const owner = await schoolOwner(db, payment.tenantId);
  if (owner) {
    await notify(db, {
      userId: owner.id,
      tenantId: payment.tenantId,
      dedupeKey: `bank-transfer-rejected:${payment.id}`,
      type: 'payment.bank_transfer_rejected',
      title: 'We could not confirm your bank transfer',
      body: `${payment.invoice.number}: ${reason}`,
      link: `/${payment.tenant.slug}/billing`,
    });
  }
  return true;
}

/** An admin records a payment made some other way, such as cash or a cheque. */
export async function recordManualPayment(
  db: PrismaClient,
  input: { invoiceId: string; adminId: string; reference: string; appUrl: string; now?: Date },
  ctx: RequestContext = {},
): Promise<PaymentOutcome> {
  const invoice = await db.invoice.findUnique({ where: { id: input.invoiceId } });
  if (!invoice) throw new BillingError('not_found');
  const reference = input.reference.trim().slice(0, 120);
  if (reference.length < 2) throw new BillingError('bad_reference');
  return recordPayment(
    db,
    {
      invoiceId: invoice.id,
      provider: 'manual',
      providerPaymentId: `${invoice.id}:${reference.toLowerCase()}`.slice(0, 200),
      amountMinor: invoice.amountMinor,
      currency: invoice.currency,
      reference,
      confirmedById: input.adminId,
      appUrl: input.appUrl,
      now: input.now,
    },
    ctx,
  );
}
