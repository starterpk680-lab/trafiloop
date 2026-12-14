import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { createPrismaClient } from './client.js';
import { checkSlugAvailability, reserveSlug, SlugUnavailableError } from './slugs.js';

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('school slugs', () => {
  const prisma = url ? createPrismaClient({ url }) : undefined;
  const db = prisma!;
  /** Slugs made by these tests, removed afterwards. */
  const made: string[] = [];
  const reservedNames: string[] = [];

  function freshSlug(prefix: string): string {
    const slug = `${prefix}-${randomUUID().slice(0, 8)}`;
    made.push(slug);
    return slug;
  }
  const inAnHour = () => new Date(Date.now() + 3_600_000);

  async function createTenant(slug: string) {
    return db.tenant.create({
      data: {
        name: `School ${slug}`,
        displayName: `School ${slug}`,
        type: 'school',
        slug,
        country: 'PK',
        timezone: 'Asia/Karachi',
        currency: 'PKR',
      },
    });
  }

  afterAll(async () => {
    await db.slugReservation.deleteMany({ where: { slug: { in: made } } });
    await db.tenant.deleteMany({ where: { slug: { in: made } } });
    await db.reservedSlug.deleteMany({ where: { name: { in: reservedNames } } });
    await db.$disconnect();
  });

  it('reports a free slug as available, normalised', async () => {
    const slug = freshSlug('free');
    expect(await checkSlugAvailability(db, `  ${slug.toUpperCase()} `)).toEqual({
      available: true,
      slug,
    });
  });

  it('reports format problems and built-in reserved slugs', async () => {
    expect(await checkSlugAvailability(db, 'a_b')).toEqual({
      available: false,
      reason: 'invalid_characters',
    });
    expect(await checkSlugAvailability(db, 'pricing')).toEqual({
      available: false,
      reason: 'reserved',
    });
  });

  it('honours slugs a Super Admin reserved in the database', async () => {
    const name = freshSlug('held-back');
    reservedNames.push(name);
    await db.reservedSlug.create({ data: { name, category: 'prohibited' } });
    expect(await checkSlugAvailability(db, name)).toEqual({ available: false, reason: 'reserved' });
    await expect(reserveSlug(db, name, { expiresAt: inAnHour() })).rejects.toMatchObject({
      reason: 'reserved',
    });
  });

  it('treats a slug used by a school as taken', async () => {
    const slug = freshSlug('used');
    await createTenant(slug);
    expect(await checkSlugAvailability(db, slug)).toEqual({ available: false, reason: 'taken' });
  });

  it('frees a slug once its hold runs out, and lets the next school hold it', async () => {
    const slug = freshSlug('lapsed');
    const now = new Date();
    await reserveSlug(db, slug, { expiresAt: new Date(now.getTime() + 1000), now });
    expect(await checkSlugAvailability(db, slug, now)).toEqual({
      available: false,
      reason: 'taken',
    });

    const later = new Date(now.getTime() + 5000);
    expect(await checkSlugAvailability(db, slug, later)).toEqual({ available: true, slug });
    const hold = await reserveSlug(db, slug, { expiresAt: inAnHour(), now: later });
    expect(hold.reservationStatus).toBe('held');
    expect(await db.slugReservation.count({ where: { slug } })).toBe(1);
  });

  it('gives a slug to exactly one of many registrations racing for it (Test 15)', async () => {
    const slug = freshSlug('race');
    const attempts = Array.from({ length: 10 }, () =>
      db.$transaction(async (tx) => {
        const hold = await reserveSlug(tx, slug, { expiresAt: inAnHour() });
        const tenant = await tx.tenant.create({
          data: {
            name: 'Racing School',
            displayName: 'Racing School',
            type: 'school',
            slug,
            country: 'PK',
            timezone: 'Asia/Karachi',
            currency: 'PKR',
          },
        });
        await tx.slugReservation.update({ where: { id: hold.id }, data: { tenantId: tenant.id } });
        return tenant.id;
      }),
    );
    const results = await Promise.allSettled(attempts);

    const won = results.filter((r) => r.status === 'fulfilled');
    const lost = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    expect(won).toHaveLength(1);
    for (const failure of lost) {
      expect(failure.reason).toBeInstanceOf(SlugUnavailableError);
      expect(failure.reason).toMatchObject({ reason: 'taken' });
    }
    expect(await db.tenant.count({ where: { slug } })).toBe(1);
    expect(await db.slugReservation.count({ where: { slug } })).toBe(1);
  });

  it('keeps two schools with similar names on different slugs', async () => {
    const base = freshSlug('green-valley');
    await reserveSlug(db, base, { expiresAt: inAnHour() });
    await expect(
      reserveSlug(db, base.toUpperCase(), { expiresAt: inAnHour() }),
    ).rejects.toMatchObject({ reason: 'taken' });
    const other = `${base}-2`;
    made.push(other);
    await expect(reserveSlug(db, other, { expiresAt: inAnHour() })).resolves.toMatchObject({
      slug: other,
    });
  });
});
