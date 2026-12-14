/** Money is stored as whole minor units (cents, paisa) in the school's currency. */

/**
 * Digits after the decimal point for a currency, as the runtime's currency
 * data gives them: 2 for USD, 0 for JPY and PKR, 3 for KWD.
 */
export function currencyDigits(currency: string): number {
  try {
    return (
      new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

/** "1250.50" in USD becomes 125050n. Returns null for text that is not an amount. */
export function toMinor(amount: string | number, currency: string): bigint | null {
  const text = String(amount).trim().replace(/[,\s]/g, '');
  if (!/^\d{1,13}(\.\d+)?$/.test(text)) return null;
  const digits = currencyDigits(currency);
  const [whole, fraction = ''] = text.split('.');
  if (fraction.length > digits && /[1-9]/.test(fraction.slice(digits))) return null;
  const padded = (fraction + '0'.repeat(digits)).slice(0, digits);
  return BigInt(whole! + padded);
}

/** 125050n in USD becomes "1250.50", for a form field. */
export function fromMinor(minor: bigint, currency: string): string {
  const digits = currencyDigits(currency);
  if (digits === 0) return minor.toString();
  const negative = minor < 0n;
  const text = (negative ? -minor : minor).toString().padStart(digits + 1, '0');
  return `${negative ? '-' : ''}${text.slice(0, -digits)}.${text.slice(-digits)}`;
}

export type Raise = { kind: 'percent'; value: number } | { kind: 'fixed'; minor: bigint };

/**
 * A new amount after a raise. Percentages round to the nearest minor unit, and
 * a result below zero becomes zero.
 */
export function applyRaise(minor: bigint, raise: Raise): bigint {
  const next =
    raise.kind === 'percent'
      ? (minor * BigInt(Math.round((100 + raise.value) * 10_000)) + 500_000n) / 1_000_000n
      : minor + raise.minor;
  return next < 0n ? 0n : next;
}

export const PAY_FREQUENCIES = [
  'monthly',
  'quarterly',
  'half_yearly',
  'yearly',
  'one_time',
] as const;
export type PayFrequency = (typeof PAY_FREQUENCIES)[number];

export const PAY_FREQUENCY_LABELS: Record<PayFrequency, string> = {
  monthly: 'per month',
  quarterly: 'per quarter',
  half_yearly: 'per half-year',
  yearly: 'per year',
  one_time: 'one time',
};
