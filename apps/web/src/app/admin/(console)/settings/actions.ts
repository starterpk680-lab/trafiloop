'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/server/auth/admin';
import { requestContext } from '@/server/auth/cookies';
import { db } from '@/server/db';
import { setPlanPrice, updatePlan, updateSettings } from '@/server/services/platform-admin';

export type SettingsState = { error?: string; done?: string } | undefined;

async function options() {
  const session = await requireAdmin();
  return { ...(await requestContext()), adminId: session.userId };
}

export async function saveSettings(_: SettingsState, form: FormData): Promise<SettingsState> {
  const opts = await options();
  const input = Object.fromEntries(form);
  if (!form.has('trial.grace_enabled')) input['trial.grace_enabled'] = 'false';
  const { changed, errors } = await updateSettings(db(), input, opts);
  revalidatePath('/admin/settings');
  if (Object.keys(errors).length) return { error: `Check: ${Object.keys(errors).join(', ')}` };
  return { done: changed.length ? 'Saved.' : 'Nothing changed.' };
}

export async function savePlan(_: SettingsState, form: FormData): Promise<SettingsState> {
  const opts = await options();
  try {
    await updatePlan(db(), Object.fromEntries(form) as never, opts);
  } catch {
    return { error: 'Check the values: limits must be whole numbers, or empty for unlimited.' };
  }
  revalidatePath('/admin/settings');
  return { done: 'Plan saved.' };
}

export async function savePrice(_: SettingsState, form: FormData): Promise<SettingsState> {
  const opts = await options();
  try {
    await setPlanPrice(db(), Object.fromEntries(form) as never, opts);
  } catch {
    return { error: 'Enter a 3-letter currency, a period and an amount.' };
  }
  revalidatePath('/admin/settings');
  return { done: 'Price saved.' };
}
