import { Badge } from '@trafiloop/ui/components/alert';
import type { ReactNode } from 'react';

export function PageTitle({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

const approvalTone = {
  pending_verification: 'neutral',
  pending: 'warning',
  info_requested: 'info',
  approved: 'success',
  rejected: 'danger',
  expired: 'neutral',
} as const;

const approvalLabel = {
  pending_verification: 'Email not confirmed',
  pending: 'Waiting for review',
  info_requested: 'Information requested',
  approved: 'Approved',
  rejected: 'Rejected',
  expired: 'Expired',
} as const;

export function ApprovalBadge({ status }: { status: keyof typeof approvalTone }) {
  return <Badge tone={approvalTone[status]}>{approvalLabel[status]}</Badge>;
}

const subTone = {
  pending_activation: 'neutral',
  trialing: 'info',
  active: 'success',
  past_due: 'warning',
  grace: 'warning',
  expired: 'danger',
  cancelled: 'neutral',
} as const;

const subLabel = {
  pending_activation: 'Not started',
  trialing: 'Trial',
  active: 'Paid',
  past_due: 'Payment due',
  grace: 'Grace period',
  expired: 'Expired',
  cancelled: 'Cancelled',
} as const;

export function SubscriptionBadge({ status }: { status: keyof typeof subTone }) {
  return <Badge tone={subTone[status]}>{subLabel[status]}</Badge>;
}

export function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: 'warning' | 'danger';
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold tabular-nums ${
          tone === 'warning'
            ? 'text-amber-600 dark:text-amber-400'
            : tone === 'danger'
              ? 'text-destructive'
              : ''
        }`}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
