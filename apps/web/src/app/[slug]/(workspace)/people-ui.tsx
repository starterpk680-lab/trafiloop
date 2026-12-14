import { formatMoney, PAY_FREQUENCIES, PAY_FREQUENCY_LABELS } from '@trafiloop/shared';
import Link from 'next/link';
import { SelectField, TextField } from '@/components/action-form';
import { formatDate } from '@/server/format';

export const frequencyOptions = PAY_FREQUENCIES.map((f) => ({
  value: f,
  label: PAY_FREQUENCY_LABELS[f].replace(/^per /, 'Every ').replace('one time', 'One time'),
}));

/** "Rs 4,500 per month". */
export function payLabel(row: { amountMinor: bigint; currency: string; frequency: string }) {
  return `${formatMoney(row.amountMinor, row.currency)} ${PAY_FREQUENCY_LABELS[row.frequency as 'monthly'] ?? ''}`;
}

export function AmountFields({
  prefix,
  currency,
  amountLabel,
  defaultAmount,
  defaultFrequency = 'monthly',
}: {
  prefix: string;
  currency: string;
  amountLabel: string;
  defaultAmount?: string;
  defaultFrequency?: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        name={`${prefix}amount`}
        label={`${amountLabel} (${currency})`}
        inputMode="decimal"
        defaultValue={defaultAmount}
        required
      />
      <SelectField
        name={`${prefix}frequency`}
        label="How often"
        options={frequencyOptions}
        defaultValue={defaultFrequency}
      />
    </div>
  );
}

/** A table of every amount change, newest first, marking the one in force today. */
export function PayHistory({
  rows,
  currentId,
  timeZone,
  today,
}: {
  rows: {
    id: string;
    amountMinor: bigint;
    currency: string;
    frequency: string;
    effectiveFrom: Date;
    reason: string | null;
    createdAt: Date;
  }[];
  currentId: string | null;
  timeZone: string;
  /** Today in the school's time zone, from todayIn(). */
  today: Date;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="py-2 pr-4 font-medium">From</th>
            <th className="py-2 pr-4 font-medium">Amount</th>
            <th className="py-2 pr-4 font-medium">Reason</th>
            <th className="py-2 font-medium">Entered</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {[...rows]
            .sort((a, b) => b.effectiveFrom.getTime() - a.effectiveFrom.getTime())
            .map((row) => (
              <tr key={row.id}>
                <td className="py-2.5 pr-4 whitespace-nowrap">
                  {formatDate(row.effectiveFrom, 'UTC')}
                  {row.id === currentId && (
                    <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                      Current
                    </span>
                  )}
                  {row.effectiveFrom > today && (
                    <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                      Upcoming
                    </span>
                  )}
                </td>
                <td className="py-2.5 pr-4 font-medium tabular-nums whitespace-nowrap">
                  {payLabel(row)}
                </td>
                <td className="py-2.5 pr-4 text-muted-foreground">{row.reason ?? '–'}</td>
                <td className="py-2.5 text-muted-foreground whitespace-nowrap">
                  {formatDate(row.createdAt, timeZone)}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm">
      <span className="text-muted-foreground">
        Page {page} of {pages}
      </span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link href={href(page - 1)} className="rounded-md border px-3 py-1.5 hover:bg-accent">
            Previous
          </Link>
        )}
        {page < pages && (
          <Link href={href(page + 1)} className="rounded-md border px-3 py-1.5 hover:bg-accent">
            Next
          </Link>
        )}
      </span>
    </nav>
  );
}

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
