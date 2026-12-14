import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findSchoolBySlug, type SchoolAccess } from '@/server/schools';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const copy: Record<Exclude<SchoolAccess, 'not_found'>, { title: string; body: string }> = {
  open: {
    title: 'Welcome',
    body: 'Sign-in for this workspace opens soon.',
  },
  pending: {
    title: 'Awaiting approval',
    body: 'This workspace is being reviewed. It opens once the application is approved.',
  },
  suspended: {
    title: 'Workspace unavailable',
    body: 'This workspace is not available right now. Please contact the institute.',
  },
  rejected: {
    title: 'Application not approved',
    body: 'This application was not approved, so this workspace is not available. The administrator received an email with the reason. To ask about it, write to our support team.',
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await findSchoolBySlug((await params).slug);
  return school ? { title: school.displayName, robots: { index: false } } : {};
}

export default async function SchoolPage({ params }: Props) {
  const school = await findSchoolBySlug((await params).slug);
  if (!school) notFound();
  const { title, body } = copy[school.access as Exclude<SchoolAccess, 'not_found'>];

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-medium text-primary">{school.displayName}</p>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{body}</p>
      <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        Trafiloop
      </Link>
    </main>
  );
}
