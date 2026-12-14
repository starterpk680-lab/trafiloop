import { formatMoney } from '@trafiloop/shared';
import { Input, Select } from '@trafiloop/ui/components/input';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, PageTitle, Stat } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { formatDate } from '@/server/format';
import { todayIn } from '@/server/services/people';
import {
  departments,
  listStaff,
  monthlySalaryTotal,
  parsePeopleQuery,
} from '@/server/services/people-queries';
import { Pager, payLabel } from '../people-ui';

export const metadata: Metadata = { title: 'Staff and salaries' };

const STATUSES = ['active', 'left'] as const;

export default async function StaffPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const school = await requireSchool((await params).slug, { permission: 'staff.view' });
  const query = parsePeopleQuery(await searchParams, STATUSES);
  const today = todayIn(school.tenant.timezone);
  const [list, groups, activeCount, monthly] = await Promise.all([
    listStaff(school.data, query, today),
    departments(school.data),
    school.data.staffMember.count({ where: { status: 'active' } }),
    monthlySalaryTotal(school.data, today),
  ]);
  const base = `/${school.tenant.slug}/staff`;
  const href = (page: number) => {
    const p = new URLSearchParams();
    if (query.q) p.set('q', query.q);
    if (query.status !== 'active') p.set('status', query.status);
    if (query.group) p.set('group', query.group);
    if (page > 1) p.set('page', String(page));
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <>
      <PageTitle
        title="Staff and salaries"
        description="Each staff member has their own salary. Raises are kept as history and can start on a future date."
        actions={
          <div className="flex flex-wrap gap-2">
            {school.can('staff.manage') && (
              <>
                <Link
                  href={`${base}/raise`}
                  className="rounded-md border bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
                >
                  Raise salaries
                </Link>
                <Link
                  href={`${base}/new`}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Add staff member
                </Link>
              </>
            )}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active staff" value={activeCount} />
        <Stat
          label="Monthly salaries at today’s rates"
          value={formatMoney(monthly, school.tenant.currency)}
          hint="Quarterly and yearly salaries are counted per month. One-time payments are left out."
        />
        <Stat label="Departments" value={groups.length} />
      </div>

      <form
        method="get"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4"
      >
        <label className="min-w-56 flex-1 space-y-1 text-sm">
          <span className="text-muted-foreground">Search</span>
          <Input
            name="q"
            defaultValue={query.q}
            placeholder="Name, employee number, job title or email"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Department</span>
          <Select name="group" defaultValue={query.group}>
            <option value="">All departments</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">Status</span>
          <Select name="status" defaultValue={query.status}>
            <option value="active">Active</option>
            <option value="left">Left</option>
            <option value="all">All</option>
          </Select>
        </label>
        <button
          type="submit"
          className="rounded-md bg-secondary px-4 py-2 text-sm font-medium hover:bg-secondary/80"
        >
          Show
        </button>
      </form>

      <div className="mt-4 rounded-xl border bg-card">
        {list.rows.length === 0 ? (
          <div className="p-4">
            <EmptyState>
              {query.q || query.group || query.status !== 'active'
                ? 'No staff match these filters.'
                : 'No staff yet. Add your first staff member and set their salary.'}
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Staff member</th>
                  <th className="px-4 py-3 font-medium">Job title</th>
                  <th className="px-4 py-3 font-medium">Salary today</th>
                  <th className="px-4 py-3 font-medium">Next change</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.rows.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <Link href={`${base}/${s.id}`} className="font-medium hover:underline">
                        {s.fullName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        No. {s.employeeNumber}
                        {s.department && ` · ${s.department}`}
                        {s.status !== 'active' && ` · ${s.status}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.designation}</td>
                    <td className="px-4 py-3 tabular-nums whitespace-nowrap">
                      {s.current ? (
                        payLabel(s.current)
                      ) : (
                        <span className="text-muted-foreground">Not set</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {s.upcoming
                        ? `${payLabel(s.upcoming)} from ${formatDate(s.upcoming.effectiveFrom, 'UTC')}`
                        : '–'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pager page={query.page} pages={list.pages} href={href} />
      <p className="mt-2 text-xs text-muted-foreground">{list.total} staff match.</p>
    </>
  );
}
