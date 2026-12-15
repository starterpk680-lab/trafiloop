import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { emailWorkspaceLinks } from '../actions';

export const metadata: Metadata = { title: 'Forgot your workspace address' };
export const dynamic = 'force-dynamic';

export default function ForgotWorkspacePage() {
  return (
    <AuthShell
      kicker="Forgot your address"
      title="Get your sign-in links"
      intro="Enter your email. We will send you the sign-in link of every workspace you belong to."
      footer={
        <>
          Remembered it?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <AuthForm
        action={emailWorkspaceLinks}
        submit="Email me my links"
        fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' }]}
      />
    </AuthShell>
  );
}
