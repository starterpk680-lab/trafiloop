import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { schoolSession } from '@/server/auth/school';
import { findSchoolBySlug } from '@/server/schools';
import { schoolLogin } from '../actions';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ reset?: string; signed_out?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await findSchoolBySlug((await params).slug);
  return {
    title: school ? `Sign in · ${school.displayName}` : 'Sign in',
    robots: { index: false },
  };
}

export default async function SchoolLoginPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const school = await findSchoolBySlug(slug);
  if (!school) notFound();
  if (school.access !== 'open') redirect(`/${school.slug}`);
  if (school.slug !== slug) redirect(`/${school.slug}/login`);
  if (await schoolSession(school.slug)) redirect(`/${school.slug}/dashboard`);
  const { reset, signed_out } = await searchParams;

  return (
    <AuthShell
      kicker={school.displayName}
      title="Sign in to your workspace"
      intro="Use the email address and password of your staff account at this institute."
      footer={
        <>
          Wrong institute?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Find your workspace
          </Link>
        </>
      }
    >
      {reset === 'done' && (
        <Alert tone="success" className="mb-5">
          Your password has been changed. Sign in with the new one.
        </Alert>
      )}
      {signed_out && (
        <Alert tone="info" className="mb-5">
          You have signed out.
        </Alert>
      )}
      <AuthForm
        action={schoolLogin}
        submit="Sign in"
        fields={[
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'current-password',
          },
        ]}
      >
        <input type="hidden" name="slug" value={school.slug} />
        <p className="text-right text-sm">
          <Link
            href={`/${school.slug}/forgot-password`}
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            Forgot your password?
          </Link>
        </p>
      </AuthForm>
    </AuthShell>
  );
}
