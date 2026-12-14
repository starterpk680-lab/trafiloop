import { Prisma, type PrismaClient } from '@trafiloop/db';
import { recordPayment, type PaymentOutcome } from './billing';

interface StripeEvent {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

export type WebhookResult =
  | { status: 'duplicate' }
  | { status: 'ignored'; type: string }
  | { status: 'processed'; outcome: PaymentOutcome };

const PAID_EVENTS = new Set([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
]);

/**
 * Handles a Stripe event whose signature has already been checked. Each event
 * is stored once; an event that was fully processed before is skipped, and
 * one that failed part-way is tried again when Stripe resends it.
 */
export async function handleStripeEvent(
  db: PrismaClient,
  event: StripeEvent,
  options: { appUrl: string; now?: Date },
): Promise<WebhookResult> {
  const key = { provider_providerEventId: { provider: 'stripe', providerEventId: event.id } };
  let stored = await db.webhookEvent.findUnique({ where: key });
  if (!stored) {
    try {
      stored = await db.webhookEvent.create({
        data: {
          provider: 'stripe',
          providerEventId: event.id,
          eventType: event.type.slice(0, 100),
          payload: event as unknown as Prisma.InputJsonValue,
          signatureValid: true,
        },
      });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'))
        throw error;
      stored = await db.webhookEvent.findUniqueOrThrow({ where: key });
    }
  }
  if (stored.processedAt) return { status: 'duplicate' };

  try {
    let result: WebhookResult = { status: 'ignored', type: event.type };
    const session = event.data.object;
    const metadata = (session['metadata'] ?? {}) as Record<string, string>;
    if (
      PAID_EVENTS.has(event.type) &&
      session['payment_status'] === 'paid' &&
      metadata['invoice_id']
    ) {
      const outcome = await recordPayment(db, {
        invoiceId: metadata['invoice_id'],
        provider: 'stripe',
        providerPaymentId: String(session['payment_intent'] ?? session['id']),
        amountMinor: BigInt(Number(session['amount_total'] ?? 0)),
        currency: String(session['currency'] ?? ''),
        reference: String(session['id'] ?? ''),
        appUrl: options.appUrl,
        now: options.now,
      });
      result = { status: 'processed', outcome };
    }
    await db.webhookEvent.update({
      where: { id: stored.id },
      data: { processedAt: options.now ?? new Date(), error: null },
    });
    return result;
  } catch (error) {
    await db.webhookEvent.update({
      where: { id: stored.id },
      data: { error: error instanceof Error ? error.message.slice(0, 2000) : String(error) },
    });
    throw error;
  }
}
