import { Hourglass, ShieldAlert } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { secondaryLinkClass, StatusPage } from '@/components/status-page';
import { schoolSession } from '@/server/auth/school';
import { findSchoolBySlug, type SchoolAccess } from '@/server/schools';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const copy: Record<Exclude<SchoolAccess, 'not_found' | 'open'>, { title: string; body: string }> = {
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
  if (school.access === 'open') {
    redirect(
      (await schoolSession(school.slug)) ? `/${school.slug}/dashboard` : `/${school.slug}/login`,
    );
  }
  const { title, body } = copy[school.access as Exclude<SchoolAccess, 'not_found' | 'open'>];

  return (
    <StatusPage
      code={
        <span className="float-soft grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-xl shadow-brand-blue/30">
          {school.access === 'pending' ? (
            <Hourglass className="size-9" aria-hidden />
          ) : (
            <ShieldAlert className="size-9" aria-hidden />
          )}
        </span>
      }
      title={
        <>
          <span className="mb-3 block text-sm font-semibold tracking-widest text-brand-blue uppercase">
            {school.displayName}
          </span>
          {title}
        </>
      }
      actions={
        <Link href="/" className={secondaryLinkClass}>
          Go to Trafiloop
        </Link>
      }
    >
      {body}
    </StatusPage>
  );
}
