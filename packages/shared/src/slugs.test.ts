import { describe, expect, it } from 'vitest';
import { RESERVED_SLUGS, checkSlug, slugify, suggestSlugs } from './slugs.js';

describe('checkSlug', () => {
  it.each([
    ['ab', 'too_short'],
    ['a'.repeat(31), 'too_long'],
    ['green_valley', 'invalid_characters'],
    ['green valley', 'invalid_characters'],
    ['grünwald', 'invalid_characters'],
    ['-green', 'hyphen_at_edge'],
    ['green-', 'hyphen_at_edge'],
    ['green--valley', 'double_hyphen'],
    ['12345', 'all_digits'],
    ['admin', 'reserved'],
    ['Pricing', 'reserved'],
  ])('rejects %s (%s)', (input, problem) => {
    expect(checkSlug(input)).toEqual({ ok: false, problem });
  });

  it('accepts a good slug and ignores case and spaces', () => {
    expect(checkSlug(' Green-Valley2 ')).toEqual({ ok: true, slug: 'green-valley2' });
  });

  it('honours extra reserved names from the database', () => {
    expect(checkSlug('kingsway', ['kingsway'])).toEqual({ ok: false, problem: 'reserved' });
  });

  it('keeps every built-in reserved slug lowercase and well-formed apart from being reserved', () => {
    for (const slug of RESERVED_SLUGS) {
      expect(checkSlug(slug)).toEqual({ ok: false, problem: 'reserved' });
    }
  });
});

describe('slugify', () => {
  it('turns a name into slug form', () => {
    expect(slugify('  St. Mary’s High School & College ')).toBe('st-marys-high-school-and');
    expect(slugify('École Française')).toBe('ecole-francaise');
  });

  it('cuts long names at a word break', () => {
    expect(slugify('The Very Long International Grammar School of Excellence')).toBe(
      'the-very-long-international',
    );
  });
});

describe('suggestSlugs', () => {
  it('suggests valid, distinct slugs, best first', () => {
    const slugs = suggestSlugs('Green Valley School', 'Lahore');
    expect(slugs[0]).toBe('green-valley-school');
    expect(slugs).toContain('green-valley');
    expect(slugs).toContain('green-valley-lahore');
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(checkSlug(slug).ok).toBe(true);
  });

  it('falls back to numbered slugs when the name is too short or reserved', () => {
    const slugs = suggestSlugs('Admin', '', 3);
    expect(slugs).toEqual(['admin-1', 'admin-2', 'admin-3']);
  });

  it('returns as many suggestions as asked for', () => {
    expect(suggestSlugs('ABC Coaching Centre', 'Karachi', 8)).toHaveLength(8);
  });
});
