'use client';

import { Button } from '@trafiloop/ui/components/button';
import { Input } from '@trafiloop/ui/components/input';
import { useState, useTransition } from 'react';
import { resendVerificationEmail } from './actions';

export function ResendForm({ defaultEmail = '' }: { defaultEmail?: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="mt-4 flex flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => setMessage((await resendVerificationEmail(email)).message));
      }}
    >
      <Input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Administrator email"
        placeholder="you@school.edu"
      />
      <Button type="submit" variant="outline" disabled={pending}>
        Send a new link
      </Button>
      {message && (
        <p role="status" className="text-sm text-muted-foreground sm:basis-full">
          {message}
        </p>
      )}
    </form>
  );
}
