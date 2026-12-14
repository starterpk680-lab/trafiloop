'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth/admin';
import { requestContext } from '@/server/auth/cookies';
import { db } from '@/server/db';
import { appUrl, env } from '@/server/env';
import {
  addReviewNote,
  approveRegistration,
  rejectRegistration,
  reopenRegistration,
  requestMoreInformation,
  REVIEW_MESSAGES,
  ReviewError,
  setSchoolSuspended,
} from '@/server/services/review';

export type ActionState = { error?: string; done?: string } | undefined;

async function options() {
  const session = await requireAdmin();
  return {
    ...(await requestContext()),
    adminId: session.userId,
    appUrl: appUrl(),
    supportEmail: env().SUPPORT_EMAIL ?? env().MAIL_FROM,
  };
}

async function attempt(registrationId: string, run: () => Promise<string>): Promise<ActionState> {
  try {
    const done = await run();
    revalidatePath(`/admin/schools/${registrationId}`);
    revalidatePath('/admin/schools');
    return { done };
  } catch (error) {
    if (error instanceof ReviewError) return { error: REVIEW_MESSAGES[error.problem] };
    if (error instanceof Error && /required/.test(error.message)) return { error: error.message };
    throw error;
  }
}

const id = (form: FormData) => String(form.get('registrationId') ?? '');
const version = (form: FormData) => Number(form.get('version') ?? 0);

export async function approveAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  return attempt(id(form), async () => {
    const r = await approveRegistration(db(), id(form), version(form), opts);
    return r.alreadyApproved
      ? 'This school was already approved.'
      : 'Approved. The trial has started and the school has been emailed.';
  });
}

export async function rejectAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  const reason = String(form.get('reason') ?? '');
  if (reason.trim().length < 5) return { error: 'Write a reason the applicant can act on.' };
  return attempt(id(form), async () => {
    await rejectRegistration(db(), id(form), version(form), reason, opts);
    return 'Rejected. The applicant has been emailed with the reason.';
  });
}

export async function requestInfoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  const message = String(form.get('message') ?? '');
  if (message.trim().length < 5) return { error: 'Write what you need from the applicant.' };
  return attempt(id(form), async () => {
    await requestMoreInformation(db(), id(form), version(form), message, opts);
    return 'Request sent to the applicant.';
  });
}

export async function reopenAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  return attempt(id(form), async () => {
    await reopenRegistration(db(), id(form), version(form), opts);
    return 'Back in the review queue.';
  });
}

export async function noteAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  return attempt(id(form), async () => {
    await addReviewNote(db(), id(form), String(form.get('body') ?? ''), opts);
    return 'Note added.';
  });
}

export async function suspendAction(_: ActionState, form: FormData): Promise<ActionState> {
  const opts = await options();
  const suspend = form.get('suspend') === 'true';
  const reason = String(form.get('reason') ?? '');
  if (suspend && reason.trim().length < 5)
    return { error: 'Write why the school is being suspended.' };
  return attempt(id(form), async () => {
    await setSchoolSuspended(db(), String(form.get('tenantId') ?? ''), suspend, reason, opts);
    return suspend ? 'School suspended. Its users have been signed out.' : 'School reactivated.';
  });
}

export async function markNotificationsRead(): Promise<void> {
  const session = await requireAdmin();
  await db().notification.updateMany({
    where: { userId: session.userId, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath('/admin');
}
