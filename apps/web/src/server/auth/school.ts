import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { scopeToTenant } from '@trafiloop/db';
import type { PermissionKey } from '@trafiloop/shared';
import { db } from '../db';
import { findSchoolBySlug } from '../schools';
import {
  accessFor,
  currentSubscription,
  graceDaysSetting,
  type AccessState,
} from '../services/subscription';
import { readCookie, SCHOOL_COOKIE } from './cookies';
import { findSession, type ActiveSession } from './sessions';

export interface SchoolContext {
  tenant: NonNullable<Awaited<ReturnType<typeof loadTenant>>>;
  session: ActiveSession;
  roleName: string;
  permissions: ReadonlySet<PermissionKey>;
  can: (permission: PermissionKey) => boolean;
  subscription: Awaited<ReturnType<typeof currentSubscription>>;
  access: AccessState;
  /** A database client limited to this school's rows. */
  data: ReturnType<typeof scopeToTenant>;
}

function loadTenant(id: string) {
  return db().tenant.findUnique({
    where: { id },
    include: { profile: true, settings: true },
  });
}

/** The signed-in member of this school, or null. Never throws or redirects. */
export async function schoolSession(slug: string) {
  const school = await findSchoolBySlug(slug);
  if (!school || school.access !== 'open') return null;
  const session = await findSession(db(), await readCookie(SCHOOL_COOKIE), {
    tenantId: school.id,
  });
  return session ? { school, session } : null;
}

/** Loads the signed-in member's school once per request, however many components ask. */
const loadSchool = cache(async (slug: string): Promise<SchoolContext> => {
  const school = await findSchoolBySlug(slug);
  if (!school) notFound();
  if (school.access !== 'open') redirect(`/${school.slug}`);
  if (school.slug !== slug) redirect(`/${school.slug}/dashboard`);

  const session = await findSession(db(), await readCookie(SCHOOL_COOKIE), {
    tenantId: school.id,
  });
  if (!session) redirect(`/${school.slug}/login`);

  const membership = await db().schoolMembership.findUnique({
    where: { tenantId_userId: { tenantId: school.id, userId: session.userId } },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!membership || membership.status !== 'active') redirect(`/${school.slug}/login`);

  const tenant = await loadTenant(school.id);
  if (!tenant) notFound();
  const subscription = await currentSubscription(db(), school.id);
  const access = accessFor(subscription, new Date(), { graceDays: await graceDaysSetting(db()) });
  const permissions = new Set(
    membership.role.permissions.map((p) => p.permission.key as PermissionKey),
  );
  return {
    tenant,
    session,
    roleName: membership.role.name,
    permissions,
    can: (permission) => permissions.has(permission),
    subscription,
    access,
    data: scopeToTenant(db(), school.id),
  };
});

/**
 * For every page and action inside a school's workspace. It sends visitors
 * who are not signed in to this school's sign-in page, and a school whose
 * trial or subscription has ended to its billing page, unless the page is
 * part of billing. A page that needs a permission the member lacks gets a
 * not-found page.
 */
export async function requireSchool(
  slug: string,
  { billingPage = false, permission }: { billingPage?: boolean; permission?: PermissionKey } = {},
): Promise<SchoolContext> {
  const context = await loadSchool(slug);
  if (context.access.level === 'billing_only' && !billingPage) {
    redirect(`/${context.tenant.slug}/billing`);
  }
  if (permission && !context.can(permission)) notFound();
  return context;
}
