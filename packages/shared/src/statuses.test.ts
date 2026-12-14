import { describe, expect, it } from 'vitest';
import { isExpiringSoon } from './statuses.js';

describe('isExpiringSoon', () => {
  const now = new Date('2026-12-14T00:00:00Z');
  const days = (n: number) => new Date(now.getTime() + n * 86_400_000);

  it('is true with three days or less left', () => {
    expect(isExpiringSoon(days(3), now)).toBe(true);
    expect(isExpiringSoon(days(0.5), now)).toBe(true);
  });

  it('is false with more than three days left', () => {
    expect(isExpiringSoon(days(3.01), now)).toBe(false);
  });

  it('is false once the trial has ended', () => {
    expect(isExpiringSoon(days(0), now)).toBe(false);
    expect(isExpiringSoon(days(-1), now)).toBe(false);
  });
});
