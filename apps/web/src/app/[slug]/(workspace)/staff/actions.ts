'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionState } from '@/components/action-form';
import { failure, formValues, schoolAction } from '@/server/auth/school-action';
import {
  createStaffMember,
  raiseStaffSalaries,
  setStaffSalary,
  updateStaffMember,
} from '@/server/services/people';

export async function addStaff(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'staff.manage');
  const values = formValues(form);
  let id: string;
  try {
    const member = await createStaffMember(
      school.data,
      {
        ...values,
        salary: {
          amount: values['salary.amount'] ?? '',
          frequency: values['salary.frequency'] as never,
        },
      } as never,
      actor,
    );
    id = member.id;
  } catch (error) {
    return failure(error);
  }
  redirect(`/${school.tenant.slug}/staff/${id}?added=1`);
}

export async function saveStaff(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'staff.manage');
  const values = formValues(form);
  try {
    await updateStaffMember(school.data, values['id'] ?? '', values as never, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/staff`);
  return { success: 'Saved.' };
}

export async function changeSalary(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'staff.manage');
  const values = formValues(form);
  try {
    await setStaffSalary(school.data, values['id'] ?? '', values as never, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/staff/${values['id']}`);
  return { success: 'The salary change is saved and added to the history.' };
}

export async function raiseSalaries(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'staff.manage');
  try {
    const { changed } = await raiseStaffSalaries(school.data, formValues(form) as never, actor);
    revalidatePath(`/${school.tenant.slug}/staff`);
    return {
      success: `New salaries saved for ${changed} staff member${changed === 1 ? '' : 's'}. Each person’s history shows the change.`,
    };
  } catch (error) {
    return failure(error);
  }
}
