'use client';

import { Alert } from '@trafiloop/ui/components/alert';
import { Button } from '@trafiloop/ui/components/button';
import { CheckCircle2, Loader2, MailQuestion } from 'lucide-react';
import { useState, useTransition } from 'react';
import { ResendForm } from '../register/resend-form';
import { confirmEmail, type VerifyResult } from './actions';

export function VerifyPanel({ token }: { token: string }) {
  const [result, setResult] = useState<VerifyResult | null>(
    token ? null : { ok: false, message: 'This link is missing its code.', canResend: true },
  );
  const [pending, startTransition] = useTransition();

  if (result?.ok) {
    return (
      <div>
        <span
          aria-hidden
          className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-brand-cyan text-white shadow-lg shadow-emerald-500/30"
        >
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Registration received</h1>
        <p className="mt-3 text-muted-foreground">
          Your registration has been received successfully. Your trial will begin after your school
          is approved by our Super Admin team.
        </p>
        <p className="mt-3 text-muted-foreground">
          We will email you when {result.schoolName} is approved, with the link to your workspace.
        </p>
      </div>
    );
  }

  return (
    <div>
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-lg shadow-brand-blue/30"
      >
        <MailQuestion className="size-7" />
      </span>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Confirm your email</h1>
      <p className="mt-3 text-muted-foreground">
        Press the button to confirm your email address and send your application for review.
      </p>
      {result && !result.ok && (
        <Alert tone="danger" className="mt-6">
          {result.message}
        </Alert>
      )}
      {token && !result && (
        <Button
          className="mt-6"
          size="lg"
          disabled={pending}
          onClick={() => startTransition(async () => setResult(await confirmEmail(token)))}
        >
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Confirm my email
        </Button>
      )}
      {result && !result.ok && result.canResend && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-soft/70 p-6">
          <h2 className="font-medium">Get a new link</h2>
          <ResendForm />
        </div>
      )}
    </div>
  );
}
