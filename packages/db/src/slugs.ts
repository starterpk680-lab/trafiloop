import { checkSlug, type SlugProblem } from '@trafiloop/shared';
import { Prisma, type PrismaClient } from './generated/prisma/client.js';

/** A Prisma client or an open transaction. */
type Db = PrismaClient | Prisma.TransactionClient;

export type SlugAvailability =
  { available: true; slug: string } | { available: false; reason: SlugProblem | 'taken' };

/** Thrown when a slug cannot be reserved. `reason` says why. */
export class SlugUnavailableError extends Error {
  constructor(
    readonly slug: string,
    readonly reason: SlugProblem | 'taken',
  ) {
    super(`The address "${slug}" is not available (${reason}).`);
    this.name = 'SlugUnavailableError';
  }
}

async function reservedInDatabase(db: Db, slug: string): Promise<string[]> {
  const row = await db.reservedSlug.findUnique({ where: { name: slug }, select: { name: true } });
  return row ? [row.name] : [];
}

/** A reservation still blocks its slug until it is released or its hold runs out. */
function blockingReservation(now: Date): Prisma.SlugReservationWhereInput {
  return {
    OR: [
      { reservationStatus: 'assigned' },
      { reservationStatus: 'held', OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
    ],
  };
}

/**
 * Says whether a school could take this slug right now. This is advice for
 * the registration form only: two people can see "available" at once, and
 * reserveSlug decides which of them gets it.
 */
export async function checkSlugAvailability(
  db: Db,
  input: string,
  now = new Date(),
): Promise<SlugAvailability> {
  const format = checkSlug(input);
  if (!format.ok) return { available: false, reason: format.problem };
  const { slug } = format;

  if ((await reservedInDatabase(db, slug)).length > 0) {
    return { available: false, reason: 'reserved' };
  }
  const [tenant, reservation] = await Promise.all([
    db.tenant.findUnique({ where: { slug }, select: { id: true } }),
    db.slugReservation.findFirst({
      where: { slug, ...blockingReservation(now) },
      select: { id: true },
    }),
  ]);
  if (tenant || reservation) return { available: false, reason: 'taken' };
  return { available: true, slug };
}

export interface ReserveSlugOptions {
  /** The school the slug is held for, when it already exists. */
  tenantId?: string;
  /** When the hold runs out if the application goes no further. */
  expiresAt: Date;
  now?: Date;
}

/**
 * Holds a slug for a school. Safe when many registrations race for the same
 * slug: the unique index on slug_reservations.slug lets exactly one of them
 * through, and the others get SlugUnavailableError with reason "taken".
 *
 * Call it inside the same transaction that creates the school, so a failed
 * registration leaves no hold behind.
 */
export async function reserveSlug(db: Db, input: string, options: ReserveSlugOptions) {
  const format = checkSlug(input, await reservedInDatabase(db, input.trim().toLowerCase()));
  if (!format.ok) throw new SlugUnavailableError(input, format.problem);
  const { slug } = format;
  const now = options.now ?? new Date();

  // A hold that ran out, or was released, no longer blocks the slug. Clear
  // it so the unique index is free for the new hold. Looking first, and
  // deleting by id only when there is something to clear, avoids locking the
  // empty index range, which would make racing registrations deadlock.
  const stale = await db.slugReservation.findFirst({
    where: {
      slug,
      OR: [
        { reservationStatus: 'released' },
        { reservationStatus: 'held', expiresAt: { lte: now } },
      ],
    },
    select: { id: true },
  });
  if (stale) await db.slugReservation.deleteMany({ where: { id: stale.id } });

  try {
    return await db.slugReservation.create({
      data: {
        slug,
        tenantId: options.tenantId ?? null,
        reservationStatus: 'held',
        reservedAt: now,
        expiresAt: options.expiresAt,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new SlugUnavailableError(slug, 'taken');
    }
    throw error;
  }
}
