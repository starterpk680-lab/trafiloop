'use server';

import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/components/action-form';
import { SCHOOL_COOKIE, setSessionCookie } from '@/server/auth/cookies';
import { failure, formValues, schoolAction } from '@/server/auth/school-action';
import { createSession, revokeAllSessions, SCHOOL_SESSION_DAYS } from '@/server/auth/sessions';
import { db } from '@/server/db';
import { changePassword } from '@/server/services/school-auth';
import { updateSchoolProfile } from '@/server/services/school-settings';

export async function saveSchoolProfile(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'settings.update');
  try {
    await updateSchoolProfile(db(), school.tenant.id, formValues(form) as never, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}`, 'layout');
  return { success: 'Your institute details are saved.' };
}

/** Any signed-in member can change their own password. Other devices are signed out. */
export async function saveOwnPassword(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'school.view');
  const next = String(form.get('next') ?? '');
  if (next !== String(form.get('confirm') ?? '')) {
    return { error: 'The new passwords do not match.', fieldErrors: { confirm: 'Does not match' } };
  }
  const now = new Date();
  const result = await changePassword(
    db(),
    actor.userId,
    { current: String(form.get('current') ?? ''), next },
    { ...actor, now },
  );
  if (result === 'wrong_current') {
    return { error: 'Your current password is not right.', fieldErrors: { current: 'Not right' } };
  }
  if (result === 'weak_password') {
    return {
      error: 'Use at least 10 characters, with letters and at least one digit.',
      fieldErrors: { next: 'Too weak' },
    };
  }
  await revokeAllSessions(db(), actor.userId);
  const { token } = await createSession(
    db(),
    {
      userId: actor.userId,
      tenantId: school.tenant.id,
      host: school.session.host,
      lifetimeMs: SCHOOL_SESSION_DAYS * 86_400_000,
    },
    { ...actor, now },
  );
  await setSessionCookie(
    SCHOOL_COOKIE,
    `/${school.tenant.slug}`,
    token,
    SCHOOL_SESSION_DAYS * 86_400,
  );
  return { success: 'Your password is changed. Other devices have been signed out.' };
}
