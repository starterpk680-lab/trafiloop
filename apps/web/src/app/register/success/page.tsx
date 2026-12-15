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
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-lg shadow-brand-blue/30"
      >
        <MailCheck className="size-7" />
      </span>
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
      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-soft/70 p-6">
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
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-xs font-semibold text-white shadow-sm shadow-brand-blue/30">
      {n}
    </span>
  );
}
