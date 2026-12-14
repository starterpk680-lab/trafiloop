'use server';

import { checkSlug } from '@trafiloop/shared';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';

export async function markWorkspaceNotificationsRead(form: FormData): Promise<void> {
  const check = checkSlug(String(form.get('slug') ?? ''));
  if (!check.ok) redirect('/login');
  const school = await requireSchool(check.slug, { billingPage: true });
  await db().notification.updateMany({
    where: { userId: school.session.userId, tenantId: school.tenant.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath(`/${school.tenant.slug}/dashboard`);
}
