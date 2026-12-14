import { db } from '@/server/db';
import { appUrl, env } from '@/server/env';
import { verifyStripeSignature } from '@/server/payments/stripe';
import { handleStripeEvent } from '@/server/services/webhooks';

export const dynamic = 'force-dynamic';

/** Stripe calls this after a payment. The signature check stops forged calls. */
export async function POST(request: Request) {
  const secret = env().STRIPE_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: 'Stripe is not set up' }, { status: 404 });
  const payload = await request.text();
  if (!verifyStripeSignature(payload, request.headers.get('stripe-signature'), secret)) {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }
  let event: Parameters<typeof handleStripeEvent>[1];
  try {
    event = JSON.parse(payload) as typeof event;
    if (typeof event.id !== 'string' || typeof event.type !== 'string')
      throw new Error('bad event');
  } catch {
    return Response.json({ error: 'Invalid event' }, { status: 400 });
  }
  try {
    const result = await handleStripeEvent(db(), event, { appUrl: appUrl() });
    return Response.json({ received: true, result: result.status });
  } catch (error) {
    console.error('Stripe webhook failed', event.id, error);
    // A 500 makes Stripe send the event again later.
    return Response.json({ error: 'Processing failed' }, { status: 500 });
  }
}
