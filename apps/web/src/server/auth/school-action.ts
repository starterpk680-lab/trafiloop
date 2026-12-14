import 'server-only';
import type { PermissionKey } from '@trafiloop/shared';
import { checkSlug } from '@trafiloop/shared';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { ActionState } from '@/components/action-form';
import { BILLING_MESSAGES, BillingError } from '../services/billing';
import { PEOPLE_MESSAGES, PeopleError } from '../services/people';
import { TEAM_MESSAGES, TeamError } from '../services/team';
import { requestContext } from './cookies';
import { requireSchool } from './school';

/**
 * The start of every school form action: checks the session for the school
 * named in the form and the permission the action needs. The school in the
 * form only picks which session to check, so changing it cannot reach
 * another school.
 */
export async function schoolAction(
  form: FormData,
  permission: PermissionKey,
  { billingPage = false }: { billingPage?: boolean } = {},
) {
  const check = checkSlug(String(form.get('slug') ?? ''));
  if (!check.ok) redirect('/login');
  const school = await requireSchool(check.slug, { permission, billingPage });
  const context = await requestContext();
  return {
    school,
    actor: {
      userId: school.session.userId,
      tenantId: school.tenant.id,
      currency: school.tenant.currency,
      ip: context.ip,
      userAgent: context.userAgent,
    },
  };
}

/** Turns validation and known problems into messages next to the right fields. */
export function failure(error: unknown): ActionState {
  if (error instanceof z.ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join('.');
      fieldErrors[key] ??= issue.message;
    }
    return { error: 'Some fields need attention.', fieldErrors };
  }
  if (error instanceof PeopleError) {
    const message = PEOPLE_MESSAGES[error.problem];
    return error.field
      ? { error: message, fieldErrors: { [error.field]: message } }
      : { error: message };
  }
  if (error instanceof BillingError) return { error: BILLING_MESSAGES[error.problem] };
  if (error instanceof TeamError) {
    const message = TEAM_MESSAGES[error.problem];
    return error.field
      ? { error: message, fieldErrors: { [error.field]: message } }
      : { error: message };
  }
  throw error;
}

/** Form values as plain strings, for passing to a schema. */
export function formValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) if (typeof value === 'string') values[key] = value;
  return values;
}
