import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { db } from '@/server/db';
import { env } from '@/server/env';
import { platformAdminCount } from '@/server/services/admin-auth';
import { adminSetup } from '../auth-actions';
import { AuthForm } from '@/components/auth-form';
import { AdminAuthShell } from '../auth-shell';

export const metadata: Metadata = { title: 'First Super Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminSetupPage() {
  if ((await platformAdminCount(db())) > 0) redirect('/admin/login');
  if (!env().ADMIN_SETUP_TOKEN) {
    return (
      <AdminAuthShell
        title="Setup is switched off"
        intro="To create the first Super Admin, add ADMIN_SETUP_TOKEN to the server's environment variables, redeploy, and open this page again."
      >
        <span />
      </AdminAuthShell>
    );
  }
  return (
    <AdminAuthShell
      title="Create the first Super Admin"
      intro="This page works once. After the first admin exists it closes, and you should remove ADMIN_SETUP_TOKEN from the server."
    >
      <AuthForm
        action={adminSetup}
        submit="Create Super Admin"
        fields={[
          {
            name: 'token',
            label: 'Setup token',
            type: 'password',
            hint: 'The value of ADMIN_SETUP_TOKEN',
          },
          { name: 'name', label: 'Your name', autoComplete: 'name' },
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'new-password',
            hint: 'At least 10 characters, with letters and a digit',
          },
        ]}
      />
    </AdminAuthShell>
  );
}
