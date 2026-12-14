'use client';

import { Alert } from '@trafiloop/ui/components/alert';
import { Button } from '@trafiloop/ui/components/button';
import { Textarea } from '@trafiloop/ui/components/input';
import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import {
  approveAction,
  noteAction,
  reopenAction,
  rejectAction,
  requestInfoAction,
  suspendAction,
  type ActionState,
} from '../actions';

type Props = {
  registrationId: string;
  tenantId: string;
  version: number;
  status: string;
  tenantStatus: string;
  schoolName: string;
  trialDays: number;
};

/** The decision buttons on an application, each confirming in a dialog first. */
export function DecisionPanel({
  registrationId,
  tenantId,
  version,
  status,
  tenantStatus,
  schoolName,
  trialDays,
}: Props) {
  const hidden = (
    <>
      <input type="hidden" name="registrationId" value={registrationId} />
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="version" value={version} />
    </>
  );
  const open = status === 'pending' || status === 'info_requested';

  return (
    <div className="space-y-3">
      {open && (
        <ConfirmDialog
          trigger="Approve"
          title={`Approve ${schoolName}?`}
          action={approveAction}
          confirm="Approve and start trial"
        >
          {hidden}
          <p className="text-sm text-muted-foreground">
            The workspace becomes active right away, the {trialDays}-day free trial starts now, and
            the administrator gets an email with the sign-in link.
          </p>
        </ConfirmDialog>
      )}
      {open && (
        <ConfirmDialog
          trigger="Reject"
          variant="destructive"
          title={`Reject ${schoolName}?`}
          action={rejectAction}
          confirm="Reject application"
        >
          {hidden}
          <label className="block space-y-2 text-sm">
            <span className="font-medium">Reason, sent to the applicant</span>
            <Textarea
              name="reason"
              required
              minLength={5}
              placeholder="For example: we could not confirm the registration number."
            />
          </label>
        </ConfirmDialog>
      )}
      {status === 'pending' && (
        <ConfirmDialog
          trigger="Ask for information"
          variant="outline"
          title="What do you need from the applicant?"
          action={requestInfoAction}
          confirm="Send request"
        >
          {hidden}
          <Textarea
            name="message"
            required
            minLength={5}
            placeholder="For example: please send a copy of your school registration certificate."
          />
        </ConfirmDialog>
      )}
      {status === 'info_requested' && (
        <ConfirmDialog
          trigger="Back to review queue"
          variant="outline"
          title="Put this application back in the queue?"
          action={reopenAction}
          confirm="Move to queue"
        >
          {hidden}
          <p className="text-sm text-muted-foreground">
            Use this when the applicant has sent what you asked for.
          </p>
        </ConfirmDialog>
      )}
      {status === 'approved' && tenantStatus === 'active' && (
        <ConfirmDialog
          trigger="Suspend school"
          variant="destructive"
          title={`Suspend ${schoolName}?`}
          action={suspendAction}
          confirm="Suspend"
        >
          {hidden}
          <input type="hidden" name="suspend" value="true" />
          <p className="text-sm text-muted-foreground">
            Everyone at the school is signed out and nobody can sign in until you reactivate it.
            Data is kept.
          </p>
          <Textarea
            name="reason"
            required
            minLength={5}
            placeholder="Reason, kept in the audit history"
          />
        </ConfirmDialog>
      )}
      {tenantStatus === 'suspended' && (
        <ConfirmDialog
          trigger="Reactivate school"
          title={`Reactivate ${schoolName}?`}
          action={suspendAction}
          confirm="Reactivate"
        >
          {hidden}
          <input type="hidden" name="suspend" value="false" />
          <p className="text-sm text-muted-foreground">Users at the school can sign in again.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export function NoteForm({ registrationId }: { registrationId: string }) {
  const [state, run, pending] = useActionState(noteAction, undefined);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={form}
      action={async (data) => {
        await run(data);
        form.current?.reset();
      }}
      className="space-y-2"
    >
      <input type="hidden" name="registrationId" value={registrationId} />
      <Textarea
        name="body"
        required
        placeholder="Add an internal note. Only Super Admins see it."
      />
      {state?.error && <p className="text-xs text-destructive">{state.error}</p>}
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        Add note
      </Button>
    </form>
  );
}

function ConfirmDialog({
  trigger,
  title,
  action,
  confirm,
  variant = 'default',
  children,
}: {
  trigger: string;
  title: string;
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  confirm: string;
  variant?: 'default' | 'destructive' | 'outline';
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, run, pending] = useActionState(action, undefined);
  useEffect(() => {
    if (state?.done) dialog.current?.close();
  }, [state]);
  return (
    <>
      <Button
        type="button"
        variant={variant}
        className="w-full"
        onClick={() => dialog.current?.showModal()}
      >
        {trigger}
      </Button>
      {state?.done && <Alert tone="success">{state.done}</Alert>}
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,30rem)] rounded-xl border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/40"
      >
        <form action={run} className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          {children}
          {state?.error && <Alert tone="danger">{state.error}</Alert>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={variant === 'outline' ? 'default' : variant}
              disabled={pending}
            >
              {confirm}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
