import type { PrismaClient } from '@trafiloop/db';
import { z } from 'zod';
import { audit, type RequestContext } from '../messages';

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullish();

const timeZones = new Set(Intl.supportedValuesOf('timeZone'));

export const schoolProfileSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter the name staff see').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{6,24}$/, 'Enter a phone number with digits, spaces or dashes'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email').max(254)),
  website: optional(500).pipe(z.url('Enter a full address starting with https://').nullish()),
  addressLine: z.string().trim().min(3, 'Enter the address').max(500),
  city: z.string().trim().min(1, 'Enter the city').max(120),
  stateProvince: z.string().trim().min(1, 'Enter the state or province').max(120),
  postalCode: optional(20),
  timezone: z.string().refine((v) => timeZones.has(v), 'Choose a time zone'),
  academicYearStart: z.coerce.number().int().min(1).max(12),
});

/**
 * Changes a school's own details. The school name on the application, the
 * address slug and the currency stay as approved: the slug is in every
 * link staff have, and fees and salaries are kept in the currency.
 */
export async function updateSchoolProfile(
  db: PrismaClient,
  tenantId: string,
  input: z.input<typeof schoolProfileSchema>,
  actor: RequestContext & { userId: string },
) {
  const data = schoolProfileSchema.parse(input);
  const before = await db.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    include: { profile: true, settings: true },
  });
  await db.$transaction([
    db.tenant.update({
      where: { id: tenantId },
      data: { displayName: data.displayName, timezone: data.timezone },
    }),
    db.tenantProfile.update({
      where: { tenantId },
      data: {
        phone: data.phone,
        email: data.email,
        website: data.website ?? null,
        addressLine: data.addressLine,
        city: data.city,
        stateProvince: data.stateProvince,
        postalCode: data.postalCode ?? null,
      },
    }),
    db.tenantSettings.update({
      where: { tenantId },
      data: { timezone: data.timezone, academicYearStart: data.academicYearStart },
    }),
  ]);
  await audit(
    db,
    {
      actorUserId: actor.userId,
      tenantId,
      action: 'school.profile_updated',
      entityType: 'tenant',
      entityId: tenantId,
      before: {
        displayName: before.displayName,
        timezone: before.timezone,
        profile: before.profile,
      },
      after: data,
    },
    actor,
  );
}
