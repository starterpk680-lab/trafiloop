import type { Metadata } from 'next';
import { PublicShell } from '@/components/site-chrome';
import { VerifyPanel } from './verify-panel';

export const metadata: Metadata = { title: 'Confirm your email', robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string }> };

/**
 * The link in the email opens this page; nothing changes until the visitor
 * presses the button. Mail scanners that open links therefore never confirm
 * an address by accident.
 */
export default async function VerifyEmailPage({ searchParams }: Props) {
  const token = (await searchParams).token ?? '';
  return (
    <PublicShell>
      <VerifyPanel token={token} />
    </PublicShell>
  );
}
