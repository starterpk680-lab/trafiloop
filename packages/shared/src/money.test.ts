import { describe, expect, it } from 'vitest';
import { formatMoney } from './locale.js';
import { applyRaise, fromMinor, toMinor } from './money.js';

describe('money', () => {
  it('converts typed amounts to minor units for each currency', () => {
    expect(toMinor('1250.50', 'EUR')).toBe(125050n);
    expect(toMinor('15000', 'PKR')).toBe(15000n);
    expect(toMinor('1,250', 'USD')).toBe(125000n);
    expect(toMinor('5000', 'JPY')).toBe(5000n);
    expect(toMinor('1.234', 'KWD')).toBe(1234n);
    expect(toMinor('12.345', 'USD')).toBeNull();
    expect(toMinor('12.340', 'USD')).toBe(1234n);
    expect(toMinor('-5', 'USD')).toBeNull();
    expect(toMinor('abc', 'USD')).toBeNull();
  });

  it('turns minor units back into a form value', () => {
    expect(fromMinor(125050n, 'GBP')).toBe('1250.50');
    expect(fromMinor(5n, 'USD')).toBe('0.05');
    expect(fromMinor(5000n, 'JPY')).toBe('5000');
  });

  it('formats with the currency', () => {
    expect(formatMoney(125050n, 'USD')).toBe('$1,250.50');
  });

  it('applies percentage and fixed raises', () => {
    expect(applyRaise(1000000n, { kind: 'percent', value: 10 })).toBe(1100000n);
    expect(applyRaise(333n, { kind: 'percent', value: 7.5 })).toBe(358n);
    expect(applyRaise(1000n, { kind: 'fixed', minor: 250n })).toBe(1250n);
    expect(applyRaise(1000n, { kind: 'fixed', minor: -5000n })).toBe(0n);
  });
});
