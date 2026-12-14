import { COUNTRY_CODES, countryName } from '@trafiloop/shared';
import { Input, Select } from '@trafiloop/ui/components/input';
import { Download } from 'lucide-react';
import Link from 'next/link';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { daysLeft, formatDateTime } from '@/server/format';
import {
  listSchools,
  parseSchoolListQuery,
  type SchoolListQuery,
  type SchoolView,
} from '@/server/services/admin-queries';
import { ApprovalBadge, EmptyState, PageTitle, SubscriptionBadge } from '../ui';

export const metadata = { title: 'Schools' };

const VIEWS: { key: SchoolView; label: string }[] = [
  { key: 'pending', label: 'Waiting for review' },
  { key: 'info_requested', label: 'Information requested' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'unverified', label: 'Email not confirmed' },
  { key: 'all', label: 'All' },
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function href(
  query: SchoolListQuery,
  change: Partial<Record<string, string | number | undefined>>,
) {
  const base: Record<string, string | undefined> = {
    view: query.view,
    q: query.q,
    country: query.country,
    type: query.type,
    from: query.from?.toISOString().slice(0, 10),
    to: query.to ? new Date(query.to.getTime() - 86_400_000).toISOString().slice(0, 10) : undefined,
    sort: query.sort,
    size: String(query.pageSize),
    page: String(query.page),
  };
  const merged = {
    ...base,
    ...Object.fromEntries(
      Object.entries(change).map(([k, v]) => [k, v === undefined ? undefined : String(v)]),
    ),
  };
  const params = new URLSearchParams(
    Object.entries(merged).filter((e): e is [string, string] => Boolean(e[1])),
  );
  return `?${params}`;
}

export default async function SchoolsPage({ searchParams }: Props) {
  await requireAdmin();
  const query = parseSchoolListQuery(await searchParams);
  const { rows, total, pages } = await listSchools(db(), query);
  const countries = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const exportHref = `/admin/schools/export${href(query, { page: undefined, size: undefined })}`;
  const fromValue = query.from?.toISOString().slice(0, 10);
  const toValue = query.to
    ? new Date(query.to.getTime() - 86_400_000).toISOString().slice(0, 10)
    : undefined;

  return (
    <>
      <PageTitle
        title="Schools"
        description={`${total} ${total === 1 ? 'application' : 'applications'} match.`}
        actions={
          <a
            href={exportHref}
            className="inline-flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm hover:bg-accent"
          >
            <Download className="size-4" aria-hidden /> Export CSV
          </a>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto border-b">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={href(query, { view: v.key, page: 1 })}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm ${
              query.view === v.key
                ? 'border-primary font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {v.label}
          </Link>
        ))}
      </div>

      <form
        className="mb-4 grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6"
        method="get"
      >
        <input type="hidden" name="view" value={query.view} />
        <Input
          name="q"
          defaultValue={query.q}
          placeholder="Search name, email, city or address"
          className="lg:col-span-2"
          aria-label="Search"
        />
        <Select name="country" defaultValue={query.country ?? ''} aria-label="Country">
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select name="type" defaultValue={query.type ?? ''} aria-label="Type">
          <option value="">All types</option>
          <option value="school">School</option>
          <option value="academy">Academy</option>
          <option value="center">Learning center</option>
          <option value="coaching">Coaching institute</option>
        </Select>
        <Input type="date" name="from" defaultValue={fromValue} aria-label="Registered from" />
        <Input type="date" name="to" defaultValue={toValue} aria-label="Registered until" />
        <Select name="sort" defaultValue={query.sort} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A to Z</option>
          <option value="students">Most students</option>
        </Select>
        <Select name="size" defaultValue={String(query.pageSize)} aria-label="Rows per page">
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </Select>
        <div className="flex gap-2 lg:col-span-2">
          <button
            type="submit"
            className="rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Apply filters
          </button>
          <Link
            href={`?view=${query.view}`}
            className="grid place-items-center rounded-md border px-4 text-sm hover:bg-accent"
          >
            Clear
          </Link>
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState>No applications match these filters.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Institute</th>
                <th className="px-4 py-3 font-medium">Administrator</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Students</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => {
                const sub = r.tenant.subscriptions[0];
                return (
                  <tr key={r.id} className="hover:bg-accent/40">
                    <td className="px-4 py-3">
                      <Link href={`/admin/schools/${r.id}`} className="font-medium hover:underline">
                        {r.schoolName}
                      </Link>
                      <p className="text-xs text-muted-foreground">/{r.requestedSlug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{r.administratorName}</p>
                      <p className="text-xs text-muted-foreground">{r.administratorEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      {r.city}, {countryName(r.country)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {r.studentCount.toLocaleString('en')}
                    </td>
                    <td className="px-4 py-3">
                      <ApprovalBadge status={r.approvalStatus} />
                    </td>
                    <td className="px-4 py-3">
                      {sub && sub.status !== 'pending_activation' ? (
                        <div className="space-y-1">
                          <SubscriptionBadge status={sub.status} />
                          {sub.status === 'trialing' && sub.trialEndAt && (
                            <p className="text-xs text-muted-foreground">
                              {daysLeft(sub.trialEndAt)} days left
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDateTime(r.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pages">
          <span className="text-muted-foreground">
            Page {query.page} of {pages}
          </span>
          <div className="flex gap-2">
            {query.page > 1 && (
              <Link
                href={href(query, { page: query.page - 1 })}
                className="rounded-md border px-3 py-1.5 hover:bg-accent"
              >
                Previous
              </Link>
            )}
            {query.page < pages && (
              <Link
                href={href(query, { page: query.page + 1 })}
                className="rounded-md border px-3 py-1.5 hover:bg-accent"
              >
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
