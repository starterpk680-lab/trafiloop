'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { ActionState } from '@/components/action-form';
import { failure, formValues, schoolAction } from '@/server/auth/school-action';
import {
  createClassGroup,
  createStudent,
  raiseStudentFees,
  setStudentFee,
  updateStudent,
} from '@/server/services/people';

export async function addStudent(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'students.manage');
  const values = formValues(form);
  let id: string;
  try {
    const student = await createStudent(
      school.data,
      {
        ...values,
        admittedOn: values['admittedOn'] ?? '',
        fee: { amount: values['fee.amount'] ?? '', frequency: values['fee.frequency'] as never },
      } as never,
      actor,
    );
    id = student.id;
  } catch (error) {
    return failure(error);
  }
  redirect(`/${school.tenant.slug}/students/${id}?added=1`);
}

export async function saveStudent(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'students.manage');
  const values = formValues(form);
  try {
    await updateStudent(school.data, values['id'] ?? '', values as never, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/students`);
  return { success: 'Saved.' };
}

export async function changeFee(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'fees.manage');
  const values = formValues(form);
  try {
    await setStudentFee(school.data, values['id'] ?? '', values as never, actor);
  } catch (error) {
    return failure(error);
  }
  revalidatePath(`/${school.tenant.slug}/students/${values['id']}`);
  return { success: 'The fee change is saved and added to the history.' };
}

export async function raiseFees(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'fees.manage');
  try {
    const { changed } = await raiseStudentFees(school.data, formValues(form) as never, actor);
    revalidatePath(`/${school.tenant.slug}/students`);
    return {
      success: `New fees saved for ${changed} student${changed === 1 ? '' : 's'}. Each student’s history shows the change.`,
    };
  } catch (error) {
    return failure(error);
  }
}

export async function addClass(form: FormData): Promise<ActionState> {
  const { school, actor } = await schoolAction(form, 'students.manage');
  try {
    const group = await createClassGroup(school.data, String(form.get('name') ?? ''), actor);
    revalidatePath(`/${school.tenant.slug}/students`);
    return { success: `Added ${group.name}.` };
  } catch (error) {
    return failure(error);
  }
}
