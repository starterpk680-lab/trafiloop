import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { findSchoolBySlug } from '@/server/schools';
import { schoolForgotPassword } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } };

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const school = await findSchoolBySlug(slug);
  if (!school) notFound();
  if (school.access !== 'open') redirect(`/${school.slug}`);

  return (
    <AuthShell
      kicker={school.displayName}
      title="Reset your password"
      intro="Enter the email you sign in with. We will email you a link to choose a new password."
      footer={
        <Link href={`/${school.slug}/login`} className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <AuthForm
        action={schoolForgotPassword}
        submit="Email me a reset link"
        fields={[{ name: 'email', label: 'Email', type: 'email', autoComplete: 'username' }]}
      >
        <input type="hidden" name="slug" value={school.slug} />
      </AuthForm>
    </AuthShell>
  );
}
