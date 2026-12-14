import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DAY_MS } from '../format';
import { signStripePayload, verifyStripeSignature } from '../payments/stripe';
import {
  APP_URL,
  createTestAdmin,
  removeSchools,
  testDb,
  testDbUrl,
  uniqueSuffix,
  verifiedSchool,
} from '../test-helpers';
import {
  addInterval,
  BillingError,
  confirmBankTransfer,
  openInvoice,
  recordPayment,
  rejectBankTransfer,
  submitBankTransfer,
} from './billing';
import { approveRegistration } from './review';
import { accessFor, currentSubscription, runSubscriptionJobs } from './subscription';
import { handleStripeEvent } from './webhooks';

describe('billing periods and signatures', () => {
  it('adds calendar months and keeps month ends in range', () => {
    expect(addInterval(new Date('2026-01-31T10:00:00Z'), 'monthly').toISOString()).toBe(
      '2026-02-28T10:00:00.000Z',
    );
    expect(addInterval(new Date('2026-03-15T00:00:00Z'), 'yearly').toISOString()).toBe(
      '2027-03-15T00:00:00.000Z',
    );
  });

  it('accepts only correctly signed, recent Stripe events', () => {
    const now = new Date('2026-12-14T10:00:00Z');
    const body = '{"id":"evt_1"}';
    const header = signStripePayload(body, 'whsec_test', now);
    expect(verifyStripeSignature(body, header, 'whsec_test', now)).toBe(true);
    expect(verifyStripeSignature(body, header, 'whsec_other', now)).toBe(false);
    expect(verifyStripeSignature(`${body} `, header, 'whsec_test', now)).toBe(false);
    expect(
      verifyStripeSignature(body, header, 'whsec_test', new Date(now.getTime() + 600_000)),
    ).toBe(false);
    expect(verifyStripeSignature(body, null, 'whsec_test', now)).toBe(false);
  });
});

describe.skipIf(!testDbUrl)('paying for a plan', async () => {
  const db = await testDb();
  const admin = await createTestAdmin(db);
  const made: string[] = [];
  const events: string[] = [];
  let planId = '';
  let priceId = '';

  beforeAll(async () => {
    const plan = await db.subscriptionPlan.findUniqueOrThrow({ where: { code: 'starter' } });
    planId = plan.id;
    const price = await db.planPrice.upsert({
      where: { planId_currency_interval: { planId, currency: 'PKR', interval: 'monthly' } },
      create: { planId, currency: 'PKR', interval: 'monthly', amountMinor: 5000n },
      update: { amountMinor: 5000n, isActive: true },
    });
    priceId = price.id;
  });

  afterAll(async () => {
    await removeSchools(db, made);
    await db.webhookEvent.deleteMany({ where: { providerEventId: { in: events } } });
    await db.notification.deleteMany({ where: { userId: admin.id } });
    await db.planPrice.delete({ where: { id: priceId } });
    await db.user.delete({ where: { id: admin.id } });
    await db.$disconnect();
  });

  const approved = async (approvedAt: Date) => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    await approveRegistration(db, s.registrationId, s.version, {
      adminId: admin.id,
      appUrl: APP_URL,
      now: approvedAt,
    });
    return s;
  };

  const stripeEvent = (
    invoice: { id: string; amountMinor: bigint },
    amount = invoice.amountMinor,
  ) => {
    const id = `evt_test_${uniqueSuffix()}`;
    events.push(id);
    return {
      id,
      type: 'checkout.session.completed',
      data: {
        object: {
          id: `cs_test_${uniqueSuffix()}`,
          payment_intent: `pi_test_${uniqueSuffix()}`,
          payment_status: 'paid',
          amount_total: Number(amount),
          currency: 'pkr',
          metadata: { invoice_id: invoice.id },
        },
      },
    };
  };

  it('restores full access when an expired school pays (Test 13)', async () => {
    const start = new Date(Date.now() - 20 * DAY_MS);
    const s = await approved(start);
    await runSubscriptionJobs(db, { appUrl: APP_URL, now: new Date(), tenantIds: [s.tenantId] });
    const expired = await currentSubscription(db, s.tenantId);
    expect(accessFor(expired, new Date(), { graceDays: 0 }).level).toBe('billing_only');

    const invoice = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    expect(invoice).toMatchObject({ status: 'open', currency: 'PKR', amountMinor: 5000n });
    expect(invoice.number).toMatch(/^INV-\d{4}-\d{6}$/);

    const event = stripeEvent(invoice);
    const result = await handleStripeEvent(db, event, { appUrl: APP_URL });
    expect(result).toMatchObject({ status: 'processed', outcome: { status: 'applied' } });

    const sub = await currentSubscription(db, s.tenantId);
    expect(sub).toMatchObject({ status: 'active', trialStatus: 'converted_to_paid', planId });
    expect(accessFor(sub, new Date(), { graceDays: 0 }).level).toBe('full');
    expect(await db.invoice.findUnique({ where: { id: invoice.id } })).toMatchObject({
      status: 'paid',
      openKey: null,
    });

    // Stripe sends the same event again: nothing changes and no second email.
    expect(await handleStripeEvent(db, event, { appUrl: APP_URL })).toEqual({
      status: 'duplicate',
    });
    const again = await currentSubscription(db, s.tenantId);
    expect(again?.currentPeriodEnd).toEqual(sub?.currentPeriodEnd);
    expect(
      await db.emailOutbox.count({ where: { tenantId: s.tenantId, template: 'payment_received' } }),
    ).toBe(1);
  });

  it('makes one invoice for a double click and numbers invoices uniquely', async () => {
    const s = await approved(new Date());
    const both = await Promise.all([
      openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' }),
      openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' }),
    ]);
    expect(both[0].id).toBe(both[1].id);
    expect(await db.invoice.count({ where: { tenantId: s.tenantId, status: 'open' } })).toBe(1);

    await expect(
      openInvoice(db, { tenantId: s.tenantId, planId, interval: 'yearly' }),
    ).rejects.toBeInstanceOf(BillingError);
  });

  it('applies a payment once, however many times it is reported', async () => {
    const s = await approved(new Date());
    const invoice = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    const input = {
      invoiceId: invoice.id,
      provider: 'stripe',
      providerPaymentId: `pi_test_${uniqueSuffix()}`,
      amountMinor: 5000n,
      currency: 'pkr',
      appUrl: APP_URL,
    };
    const results = await Promise.all([recordPayment(db, input), recordPayment(db, input)]);
    expect(results.map((r) => r.status).sort()).toEqual(['already_applied', 'applied']);
    expect(await db.payment.count({ where: { invoiceId: invoice.id, status: 'succeeded' } })).toBe(
      1,
    );

    // A second, different payment for the paid invoice is kept for a refund, not applied.
    const extra = await recordPayment(db, {
      ...input,
      providerPaymentId: `pi_test_${uniqueSuffix()}`,
    });
    expect(extra.status).toBe('rejected');
  });

  it('refuses a payment for the wrong amount', async () => {
    const s = await approved(new Date());
    const invoice = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    const result = await handleStripeEvent(db, stripeEvent(invoice, 4000n), { appUrl: APP_URL });
    expect(result).toMatchObject({ status: 'processed', outcome: { status: 'rejected' } });
    expect((await db.invoice.findUnique({ where: { id: invoice.id } }))?.status).toBe('open');
  });

  it('starts a renewal when the current paid period ends', async () => {
    const s = await approved(new Date());
    const first = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    const pay = (invoiceId: string) =>
      recordPayment(db, {
        invoiceId,
        provider: 'manual',
        providerPaymentId: `${invoiceId}:receipt`,
        amountMinor: 5000n,
        currency: 'PKR',
        appUrl: APP_URL,
      });
    const one = await pay(first.id);
    const second = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    const two = await pay(second.id);
    if (one.status !== 'applied' || two.status !== 'applied') throw new Error('not applied');
    expect(two.periodEnd).toEqual(addInterval(one.periodEnd, 'monthly'));
  });

  it('confirms or turns down a reported bank transfer', async () => {
    const s = await approved(new Date());
    const invoice = await openInvoice(db, { tenantId: s.tenantId, planId, interval: 'monthly' });
    const reported = await submitBankTransfer(db, {
      tenantId: s.tenantId,
      invoiceId: invoice.id,
      reference: 'HBL 778812',
    });
    expect(reported.status).toBe('pending');
    expect(await db.notification.count({ where: { userId: admin.id } })).toBeGreaterThan(0);
    await expect(
      submitBankTransfer(db, {
        tenantId: s.tenantId,
        invoiceId: invoice.id,
        reference: 'hbl 778812',
      }),
    ).rejects.toMatchObject({ problem: 'already_submitted' });

    // Another school cannot report a transfer against this invoice.
    const other = await approved(new Date());
    await expect(
      submitBankTransfer(db, {
        tenantId: other.tenantId,
        invoiceId: invoice.id,
        reference: 'X 12345',
      }),
    ).rejects.toMatchObject({ problem: 'not_found' });

    const wrong = await submitBankTransfer(db, {
      tenantId: s.tenantId,
      invoiceId: invoice.id,
      reference: 'typo 1234',
    });
    expect(
      await rejectBankTransfer(db, { paymentId: wrong.id, adminId: admin.id, reason: 'Not found' }),
    ).toBe(true);

    const done = await confirmBankTransfer(db, {
      paymentId: reported.id,
      adminId: admin.id,
      appUrl: APP_URL,
    });
    expect(done.status).toBe('applied');
    expect(
      await confirmBankTransfer(db, { paymentId: reported.id, adminId: admin.id, appUrl: APP_URL }),
    ).toEqual({ status: 'already_applied' });
    expect((await currentSubscription(db, s.tenantId))?.status).toBe('active');
  });
});
