import { Input } from '@trafiloop/ui/components/input';
import Link from 'next/link';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { formatDateTime } from '@/server/format';
import { auditTrail } from '@/server/services/admin-queries';
import { EmptyState, PageTitle } from '../ui';

export const metadata = { title: 'Audit history' };

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const action = params.action?.trim().slice(0, 100) || undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);
  const { rows, total, pages } = await auditTrail(db(), { action, page, pageSize: 50 });
  const link = (p: number) =>
    `?${new URLSearchParams({ ...(action ? { action } : {}), page: String(p) })}`;

  return (
    <>
      <PageTitle
        title="Audit history"
        description={`${total} recorded actions. Records cannot be edited or deleted from here.`}
      />
      <form method="get" className="mb-4 flex max-w-md gap-2">
        <Input
          name="action"
          defaultValue={action}
          placeholder="Filter by action, like registration or plan"
          aria-label="Action"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Filter
        </button>
      </form>
      {rows.length === 0 ? (
        <EmptyState>No actions recorded yet.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">By</th>
                <th className="px-4 py-3 font-medium">School</th>
                <th className="px-4 py-3 font-medium">From</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                    {formatDateTime(r.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{r.action}</td>
                  <td className="px-4 py-3">
                    {r.actor ? r.actor.name : <span className="text-muted-foreground">System</span>}
                  </td>
                  <td className="px-4 py-3">
                    {r.tenant ? `${r.tenant.displayName} (/${r.tenant.slug})` : '-'}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{r.ipAddress ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex justify-between text-sm">
          <span className="text-muted-foreground">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link className="rounded-md border px-3 py-1.5" href={link(page - 1)}>
                Previous
              </Link>
            )}
            {page < pages && (
              <Link className="rounded-md border px-3 py-1.5" href={link(page + 1)}>
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
