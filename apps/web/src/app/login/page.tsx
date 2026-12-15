import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { appUrl } from '@/server/env';
import { findWorkspace } from './actions';

export const metadata: Metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function FindWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;
  const base = appUrl().replace(/^https?:\/\//, '');
  return (
    <AuthShell
      kicker="Sign in"
      title="Find your workspace"
      intro={
        <>
          Every institute on Trafiloop has its own address, such as{' '}
          <span className="font-medium text-foreground">{base}/green-valley</span>. Enter yours to
          go to its sign-in page.
        </>
      }
      footer={
        <>
          New to Trafiloop?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Register your institute
          </Link>
        </>
      }
    >
      {reset === 'done' && (
        <Alert tone="success" className="mb-5">
          Your password has been changed. Find your workspace to sign in with it.
        </Alert>
      )}
      <AuthForm
        action={findWorkspace}
        submit="Continue"
        fields={[
          {
            name: 'workspace',
            label: 'Workspace address',
            autoComplete: 'off',
            hint: 'The part after the slash, or the whole address.',
          },
        ]}
      >
        <p className="-mt-2 text-right text-sm">
          <Link
            href="/login/forgot"
            className="font-medium text-brand-blue underline-offset-4 hover:underline"
          >
            Forgot your address?
          </Link>
        </p>
      </AuthForm>
    </AuthShell>
  );
}
