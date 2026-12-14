import { createHmac, timingSafeEqual } from 'node:crypto';
import { currencyDigits } from '@trafiloop/shared';

/**
 * Stripe Checkout through Stripe's REST API, so no SDK is needed. Only used
 * when STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are both set.
 */
const API = 'https://api.stripe.com/v1';

export interface CheckoutInput {
  secretKey: string;
  invoiceId: string;
  invoiceNumber: string;
  tenantId: string;
  description: string;
  currency: string;
  amountMinor: bigint;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
}

/** Stripe wants amounts in 3-decimal currencies rounded to the nearest 10. */
export function stripeAmount(amountMinor: bigint, currency: string): bigint | null {
  if (currencyDigits(currency) === 3 && amountMinor % 10n !== 0n) return null;
  return amountMinor;
}

export async function createCheckoutSession(
  input: CheckoutInput,
  fetcher: typeof fetch = fetch,
): Promise<{ id: string; url: string }> {
  const amount = stripeAmount(input.amountMinor, input.currency);
  if (amount === null) throw new Error('Stripe cannot charge this amount in this currency.');
  const form = new URLSearchParams({
    mode: 'payment',
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    client_reference_id: input.invoiceId,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': input.currency.toLowerCase(),
    'line_items[0][price_data][unit_amount]': amount.toString(),
    'line_items[0][price_data][product_data][name]': input.description,
    'metadata[invoice_id]': input.invoiceId,
    'metadata[tenant_id]': input.tenantId,
    'payment_intent_data[metadata][invoice_id]': input.invoiceId,
    'payment_intent_data[description]': `Trafiloop ${input.invoiceNumber}`,
  });
  if (input.customerEmail) form.set('customer_email', input.customerEmail);

  const response = await fetcher(`${API}/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${input.secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': `checkout-${input.invoiceId}-${amount}`,
    },
    body: form,
  });
  const body = (await response.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };
  if (!response.ok || !body.id || !body.url) {
    throw new Error(`Stripe: ${body.error?.message ?? response.status}`);
  }
  return { id: body.id, url: body.url };
}

/**
 * Checks the Stripe-Signature header: HMAC-SHA256 of "<timestamp>.<raw body>"
 * with the webhook secret, within five minutes of now.
 */
export function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  now: Date = new Date(),
  toleranceSeconds = 300,
): boolean {
  if (!header) return false;
  const parts = header.split(',').map((p) => p.trim().split('='));
  const timestamp = Number(parts.find(([k]) => k === 't')?.[1]);
  const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v ?? '');
  if (!Number.isFinite(timestamp) || signatures.length === 0) return false;
  if (Math.abs(now.getTime() / 1000 - timestamp) > toleranceSeconds) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest();
  return signatures.some((sig) => {
    const given = Buffer.from(sig, 'hex');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** Builds a valid header, for tests. */
export function signStripePayload(payload: string, secret: string, now: Date = new Date()) {
  const t = Math.floor(now.getTime() / 1000);
  const v1 = createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex');
  return `t=${t},v1=${v1}`;
}
