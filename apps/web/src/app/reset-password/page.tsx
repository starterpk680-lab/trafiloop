import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { choosePassword } from './actions';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; school?: string }>;
}) {
  const { token, school } = await searchParams;
  return (
    <AuthShell
      kicker="Account"
      title="Choose a new password"
      intro="After this, every device signed in to your account is signed out."
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      {token ? (
        <AuthForm
          action={choosePassword}
          submit="Save new password"
          fields={[
            {
              name: 'password',
              label: 'New password',
              type: 'password',
              autoComplete: 'new-password',
              hint: 'At least 10 characters, with letters and at least one digit.',
            },
            {
              name: 'confirm',
              label: 'Repeat new password',
              type: 'password',
              autoComplete: 'new-password',
            },
          ]}
        >
          <input type="hidden" name="token" value={token} />
          {school && <input type="hidden" name="school" value={school} />}
        </AuthForm>
      ) : (
        <Alert tone="warning">
          This page needs the link from your reset email. Open the link from the email again.
        </Alert>
      )}
    </AuthShell>
  );
}
