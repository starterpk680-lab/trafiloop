import { MailCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/site-chrome';
import { ResendForm } from '../resend-form';

export const metadata: Metadata = { title: 'Check your email', robots: { index: false } };

type Props = { searchParams: Promise<{ email?: string }> };

export default async function RegisterSuccessPage({ searchParams }: Props) {
  const email = (await searchParams).email?.slice(0, 254) ?? '';
  return (
    <PublicShell>
      <MailCheck className="size-10 text-primary" aria-hidden />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Check your email</h1>
      <p className="mt-3 text-muted-foreground">
        We sent a verification link to{' '}
        {email ? <strong className="text-foreground">{email}</strong> : 'your email'}. Open it to
        confirm the address. Your application goes to our review team as soon as you do.
      </p>
      <ol className="mt-8 space-y-4 text-sm">
        <li className="flex gap-3">
          <StepNumber n={1} /> Confirm your email with the link. It works for 48 hours.
        </li>
        <li className="flex gap-3">
          <StepNumber n={2} /> Our team reviews your institute&apos;s details.
        </li>
        <li className="flex gap-3">
          <StepNumber n={3} /> Once approved, you get an email with your workspace address, and your
          7-day free trial starts.
        </li>
      </ol>
      <div className="mt-10 rounded-xl border bg-card p-6">
        <h2 className="font-medium">No email?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Check your spam folder first. If it is not there, we can send a new link.
        </p>
        <ResendForm defaultEmail={email} />
      </div>
    </PublicShell>
  );
}

function StepNumber({ n }: { n: number }) {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
      {n}
    </span>
  );
}
