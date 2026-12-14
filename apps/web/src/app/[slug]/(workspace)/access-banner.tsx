import Link from 'next/link';
import type { AccessState } from '@/server/services/subscription';
import { formatDate } from '@/server/format';

/** The strip under the header that says how long full access lasts. Worked out on the server. */
export function AccessBanner({
  access,
  slug,
  timeZone,
  canPay,
}: {
  access: AccessState;
  slug: string;
  timeZone: string;
  canPay: boolean;
}) {
  const ends = access.endsAt ? formatDate(access.endsAt, timeZone) : null;
  const days = access.daysLeft ?? 0;
  const dayWord = `${days} day${days === 1 ? '' : 's'}`;
  let tone: 'info' | 'warning' | 'danger';
  let text: string;

  if (access.level === 'billing_only') {
    tone = 'danger';
    text =
      access.phase === 'none'
        ? 'This workspace has no active plan. Your data is safe. Choose a plan to open it.'
        : 'Your trial or subscription has ended. Your data is safe, and full access returns as soon as a payment is confirmed.';
  } else if (access.phase === 'trial') {
    tone = days <= 3 ? 'warning' : 'info';
    text = `Free trial: ${dayWord} left. It ends on ${ends}.`;
  } else if (access.phase === 'grace') {
    tone = 'warning';
    text = `Your plan has ended. You keep full access during a grace period until ${ends}.`;
  } else if (access.phase === 'paid' && days <= 7) {
    tone = 'info';
    text = `Your current period ends on ${ends}. Renew to keep uninterrupted access.`;
  } else {
    return null;
  }

  const styles = {
    info: 'border-primary/20 bg-primary/5 text-foreground',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200',
    danger: 'border-destructive/30 bg-destructive/10 text-destructive',
  }[tone];

  return (
    <div className={`border-b ${styles}`} role="status">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-6">
        <p>{text}</p>
        {canPay && (
          <Link
            href={`/${slug}/billing`}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            {access.level === 'billing_only' ? 'Restore access' : 'Choose a plan'}
          </Link>
        )}
      </div>
    </div>
  );
}
