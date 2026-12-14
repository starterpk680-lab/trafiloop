'use client';

import { Alert } from '@trafiloop/ui/components/alert';
import { Button } from '@trafiloop/ui/components/button';
import { Input, Label } from '@trafiloop/ui/components/input';
import { useActionState, type ReactNode } from 'react';

/** What a form action returns: an error, or a message to show on success. */
export type FormState = { error?: string; success?: string } | undefined;

type Field = {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  inputMode?: 'numeric';
  hint?: string;
  defaultValue?: string;
  required?: boolean;
};

/** A small form posting to a server action, showing its error. */
export function AuthForm({
  action,
  fields,
  submit,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className="space-y-5">
      {fields.map((f) => (
        <label key={f.name} className="block space-y-2">
          <Label as="span">{f.label}</Label>
          <Input
            name={f.name}
            type={f.type ?? 'text'}
            autoComplete={f.autoComplete}
            inputMode={f.inputMode}
            defaultValue={f.defaultValue}
            required={f.required ?? true}
          />
          {f.hint && <span className="block text-xs text-muted-foreground">{f.hint}</span>}
        </label>
      ))}
      {children}
      {state?.error && <Alert tone="danger">{state.error}</Alert>}
      {state?.success && <Alert tone="success">{state.success}</Alert>}
      <Button type="submit" className="w-full" disabled={pending}>
        {submit}
      </Button>
    </form>
  );
}
