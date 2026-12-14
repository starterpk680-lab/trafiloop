import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { appUrl } from '@/server/env';
import { emailWorkspaceLinks, findWorkspace } from './actions';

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
      />
      <div className="my-6 border-t" />
      <h2 className="text-sm font-semibold">Forgot your address?</h2>
      <p className="mb-4 mt-1 text-sm text-muted-foreground">
        We will email you the sign-in links of every workspace you belong to.
      </p>
      <AuthForm
        action={emailWorkspaceLinks}
        submit="Email me my links"
        fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' }]}
      />
    </AuthShell>
  );
}
