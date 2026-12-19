import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentAdmin } from '@/server/auth/admin';
import { adminLogin } from '../auth-actions';
import { AuthForm } from '@/components/auth-form';
import { AdminAuthShell } from '../auth-shell';

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  if (await currentAdmin()) redirect('/admin');
  const { setup } = await searchParams;
  return (
    <AdminAuthShell
      title="Sign in"
      intro="For Super Admins only. School staff sign in at their school's own address."
    >
      {setup === 'done' && (
        <Alert tone="success" className="mb-5">
          Your Super Admin account is ready. Sign in with the email and password you chose.
        </Alert>
      )}
      <AuthForm
        action={adminLogin}
        submit="Continue"
        fields={[
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'current-password',
          },
        ]}
      />
    </AdminAuthShell>
  );
}
