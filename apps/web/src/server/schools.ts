import 'server-only';
import { scopeToTenant, type PrismaClient, type TenantStatus } from '@trafiloop/db';
import { checkSlug } from '@trafiloop/shared';
import { db } from './db';

/** What a visitor to <domain>/<slug> gets, by the school's status. */
export type SchoolAccess = 'open' | 'pending' | 'suspended' | 'rejected' | 'not_found';

export function accessForStatus(status: TenantStatus): SchoolAccess {
  switch (status) {
    case 'active':
      return 'open';
    case 'pending_verification':
    case 'pending_approval':
    case 'info_requested':
      return 'pending';
    case 'suspended':
      return 'suspended';
    case 'rejected':
      // The address shows that the application was not approved, and nothing else.
      return 'rejected';
  }
}

export interface PublicSchool {
  id: string;
  slug: string;
  displayName: string;
  access: SchoolAccess;
}

/** Looks a school up by the slug in its address. Unknown slugs give null. */
export async function findSchoolBySlug(
  input: string,
  client: PrismaClient = db(),
): Promise<PublicSchool | null> {
  const check = checkSlug(input);
  if (!check.ok) return null;
  const tenant = await client.tenant.findUnique({
    where: { slug: check.slug },
    select: { id: true, slug: true, displayName: true, status: true },
  });
  if (!tenant) return null;
  const access = accessForStatus(tenant.status);
  if (access === 'not_found') return null;
  return { id: tenant.id, slug: tenant.slug, displayName: tenant.displayName, access };
}

/** Thrown when school data is asked for while the school is not open. */
export class SchoolNotOpenError extends Error {
  constructor(readonly access: SchoolAccess) {
    super(`This school is not open (${access}).`);
    this.name = 'SchoolNotOpenError';
  }
}

/**
 * The only way school pages and APIs should get at school data: it checks
 * the school is open and returns a database client limited to that school.
 */
export async function openSchool(slug: string) {
  const school = await findSchoolBySlug(slug);
  if (!school) throw new SchoolNotOpenError('not_found');
  if (school.access !== 'open') throw new SchoolNotOpenError(school.access);
  return { school, data: scopeToTenant(db(), school.id) };
}
