'use server';

import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/components/action-form';
import { failure, formValues, schoolAction } from '@/server/auth/school-action';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import {
  changeMemberRole,
  inviteMember,
  resendInvitation,
  setMemberAccess,
} from '@/server/services/team';

export async function invite(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'members.manage');
  const values = formValues(form);
  try {
    const m = await inviteMember(db(), school.tenant.id, values as never, actor, {
      appUrl: appUrl(),
    });
    revalidatePath(`/${school.tenant.slug}/team`);
    return {
      success:
        m.status === 'invited'
          ? `Invitation sent to ${values['email']}. The link works for three days.`
          : `${values['email']} already has a Trafiloop account and can sign in now.`,
    };
  } catch (error) {
    return failure(error);
  }
}

export async function changeRole(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'members.manage');
  const values = formValues(form);
  try {
    await changeMemberRole(
      db(),
      school.tenant.id,
      values['id'] ?? '',
      values['roleId'] ?? '',
      actor,
    );
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/team`);
  return { success: 'Role changed.' };
}

export async function toggleAccess(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'members.manage');
  const values = formValues(form);
  const enable = values['enable'] === 'true';
  try {
    await setMemberAccess(db(), school.tenant.id, values['id'] ?? '', enable, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/team`);
  return { success: enable ? 'Access turned back on.' : 'Access turned off and signed out.' };
}

export async function resend(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'members.manage');
  try {
    const sent = await resendInvitation(
      db(),
      school.tenant.id,
      String(form.get('id') ?? ''),
      actor,
      {
        appUrl: appUrl(),
      },
    );
    return sent ? { success: 'A new invitation link is on its way.' } : {};
  } catch (error) {
    return failure(error);
  }
}
