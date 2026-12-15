import { Badge } from '@trafiloop/ui/components/alert';
import { Inbox } from 'lucide-react';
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
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span
          aria-hidden
          className="mb-3 block h-1 w-12 rounded-full bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan"
        />
        <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">{description}</p>
        )}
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
    <div className="surface surface-hover group relative overflow-hidden p-5">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-blue via-brand-purple to-brand-cyan opacity-70 transition-opacity group-hover:opacity-100"
      />
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold tracking-tight tabular-nums ${
          tone === 'warning'
            ? 'text-amber-600 dark:text-amber-400'
            : tone === 'danger'
              ? 'text-destructive'
              : 'text-navy'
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
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center text-sm text-slate-600">
      <span
        aria-hidden
        className="float-soft mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-blue/15 to-brand-purple/15 text-brand-blue"
      >
        <Inbox className="size-5" />
      </span>
      {children}
    </div>
  );
}

/** The navy welcome panel at the top of a dashboard. */
export function HeroPanel({
  kicker,
  title,
  highlight,
  description,
  children,
}: {
  kicker: string;
  title: string;
  highlight?: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-xl shadow-navy/20 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="grid-fade-dark absolute inset-0" />
        <div className="blob absolute -top-24 -right-16 size-72 rounded-full bg-brand-purple/40 blur-3xl" />
        <div
          className="blob absolute -bottom-28 left-10 size-72 rounded-full bg-brand-blue/40 blur-3xl"
          style={{ animationDelay: '-7s' }}
        />
      </div>
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-widest text-cyan-300 uppercase">{kicker}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
            {highlight && (
              <>
                {' '}
                <span className="text-gradient-light">{highlight}</span>
              </>
            )}
          </h1>
          {description && <p className="mt-2 text-sm text-slate-300">{description}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2 text-sm">{children}</div>}
      </div>
    </section>
  );
}

export const heroLinkClass =
  'rounded-xl border border-white/15 bg-white/10 px-4 py-2 font-medium text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/20';
