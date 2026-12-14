'use client';

import { Button } from '@trafiloop/ui/components/button';
import { useActionState, type ReactNode } from 'react';
import type { SettingsState } from './actions';

export function ActionForm({
  action,
  submit,
  className,
  children,
}: {
  action: (s: SettingsState, f: FormData) => Promise<SettingsState>;
  submit: string;
  className?: string;
  children: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={className}>
      {children}
      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" size="sm" disabled={pending}>
          {submit}
        </Button>
        {state?.done && <span className="text-sm text-emerald-600">{state.done}</span>}
        {state?.error && <span className="text-sm text-destructive">{state.error}</span>}
      </div>
    </form>
  );
}
