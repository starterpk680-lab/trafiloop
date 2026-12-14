'use client';

import { Alert } from '@trafiloop/ui/components/alert';
import { Button } from '@trafiloop/ui/components/button';
import { Input, Label, Select, Textarea } from '@trafiloop/ui/components/input';
import {
  createContext,
  useContext,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from 'react';

/** What a form's server action returns. */
export type ActionState =
  { error?: string; success?: string; fieldErrors?: Record<string, string> } | undefined;

const FormErrors = createContext<Record<string, string>>({});

/**
 * A form that posts to a server action and keeps what was typed when the
 * action returns an error, showing each field's message next to it.
 */
export function ActionForm({
  action,
  submit,
  children,
  className = 'space-y-5',
  resetOnSuccess = false,
  submitVariant,
  hidden,
}: {
  action: (form: FormData) => Promise<ActionState>;
  submit: string;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  submitVariant?: ComponentProps<typeof Button>['variant'];
  hidden?: Record<string, string>;
}) {
  const [state, setState] = useState<ActionState>();
  const [pending, start] = useTransition();
  const ref = useRef<HTMLFormElement>(null);
  return (
    <FormErrors.Provider value={state?.fieldErrors ?? {}}>
      <form
        ref={ref}
        className={className}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          start(async () => {
            const result = await action(form);
            setState(result);
            if (result?.success && resetOnSuccess) ref.current?.reset();
          });
        }}
      >
        {hidden &&
          Object.entries(hidden).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
        {children}
        {state?.error && <Alert tone="danger">{state.error}</Alert>}
        {state?.success && <Alert tone="success">{state.success}</Alert>}
        <Button type="submit" disabled={pending} variant={submitVariant}>
          {pending ? 'Saving…' : submit}
        </Button>
      </form>
    </FormErrors.Provider>
  );
}

function FieldShell({
  name,
  label,
  hint,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  const error = useContext(FormErrors)[name];
  return (
    <label className="block space-y-2">
      <Label as="span">{label}</Label>
      {children}
      {error ? (
        <span className="block text-xs text-destructive">{error}</span>
      ) : (
        hint && <span className="block text-xs text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

export function TextField({
  name,
  label,
  hint,
  ...props
}: { name: string; label: string; hint?: string } & ComponentProps<typeof Input>) {
  const error = useContext(FormErrors)[name];
  return (
    <FieldShell name={name} label={label} hint={hint}>
      <Input name={name} aria-invalid={error ? true : undefined} {...props} />
    </FieldShell>
  );
}

export function AreaField({
  name,
  label,
  hint,
  ...props
}: { name: string; label: string; hint?: string } & ComponentProps<typeof Textarea>) {
  return (
    <FieldShell name={name} label={label} hint={hint}>
      <Textarea name={name} {...props} />
    </FieldShell>
  );
}

export function SelectField({
  name,
  label,
  hint,
  options,
  ...props
}: {
  name: string;
  label: string;
  hint?: string;
  options: { value: string; label: string }[];
} & ComponentProps<typeof Select>) {
  return (
    <FieldShell name={name} label={label} hint={hint}>
      <Select name={name} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </FieldShell>
  );
}
