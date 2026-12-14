import type { TenantScopedClient } from '@trafiloop/db';
import { amountOn, nextChange } from './people';

export const PAGE_SIZE = 25;

export interface PeopleListQuery {
  q: string;
  status: string;
  group: string;
  page: number;
}

export function parsePeopleQuery(
  params: Record<string, string | string[] | undefined>,
  statuses: readonly string[],
): PeopleListQuery {
  const one = (key: string) => {
    const v = params[key];
    return (Array.isArray(v) ? v[0] : v)?.trim() ?? '';
  };
  const status = one('status');
  return {
    q: one('q').slice(0, 100),
    status: statuses.includes(status) || status === 'all' ? status : 'active',
    group: one('group').slice(0, 120),
    page: Math.max(1, Math.min(10_000, Number.parseInt(one('page'), 10) || 1)),
  };
}

/** Students with the fee in force today and any change waiting to start. */
export async function listStudents(data: TenantScopedClient, query: PeopleListQuery, today: Date) {
  const where = {
    ...(query.status !== 'all' ? { status: query.status as 'active' } : {}),
    ...(query.group ? { classGroupId: query.group } : {}),
    ...(query.q
      ? {
          OR: [
            { fullName: { contains: query.q } },
            { admissionNumber: { contains: query.q } },
            { guardianName: { contains: query.q } },
            { guardianPhone: { contains: query.q } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    data.student.count({ where }),
    data.student.findMany({
      where,
      orderBy: [{ fullName: 'asc' }, { admissionNumber: 'asc' }],
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { classGroup: true, fees: { orderBy: { effectiveFrom: 'asc' } } },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map(({ fees, ...student }) => ({
      ...student,
      current: amountOn(fees, today),
      upcoming: nextChange(fees, today),
    })),
  };
}

/** Staff with the salary in force today and any change waiting to start. */
export async function listStaff(data: TenantScopedClient, query: PeopleListQuery, today: Date) {
  const where = {
    ...(query.status !== 'all' ? { status: query.status as 'active' } : {}),
    ...(query.group ? { department: query.group } : {}),
    ...(query.q
      ? {
          OR: [
            { fullName: { contains: query.q } },
            { employeeNumber: { contains: query.q } },
            { designation: { contains: query.q } },
            { email: { contains: query.q } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    data.staffMember.count({ where }),
    data.staffMember.findMany({
      where,
      orderBy: [{ fullName: 'asc' }, { employeeNumber: 'asc' }],
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { salaries: { orderBy: { effectiveFrom: 'asc' } } },
    }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map(({ salaries, ...member }) => ({
      ...member,
      current: amountOn(salaries, today),
      upcoming: nextChange(salaries, today),
    })),
  };
}

/** Distinct departments, for the filter and the raise form. */
export async function departments(data: TenantScopedClient): Promise<string[]> {
  const rows = await data.staffMember.findMany({
    where: { department: { not: null } },
    select: { department: true },
    distinct: ['department'],
    orderBy: { department: 'asc' },
  });
  return rows.map((r) => r.department!).filter(Boolean);
}

/**
 * The total of everyone's current monthly-equivalent amount, for the page
 * summary. One-time amounts are left out.
 */
export function monthlyTotal(
  rows: { current: { amountMinor: bigint; frequency: string } | null }[],
): bigint {
  const perMonth: Record<string, [bigint, bigint]> = {
    monthly: [1n, 1n],
    quarterly: [1n, 3n],
    half_yearly: [1n, 6n],
    yearly: [1n, 12n],
  };
  let total = 0n;
  for (const { current } of rows) {
    const factor = current ? perMonth[current.frequency] : undefined;
    if (current && factor) total += (current.amountMinor * factor[0]) / factor[1];
  }
  return total;
}

function latestPerOwner<T extends { effectiveFrom: Date }>(rows: T[], owner: (row: T) => string) {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const key = owner(row);
    const seen = latest.get(key);
    if (!seen || row.effectiveFrom > seen.effectiveFrom) latest.set(key, row);
  }
  return [...latest.values()].map((current) => ({ current }));
}

/** Monthly fee income from all active students, at today's fees. */
export async function monthlyFeeTotal(data: TenantScopedClient, today: Date) {
  const rows = await data.studentFee.findMany({
    where: { effectiveFrom: { lte: today }, student: { status: 'active' } },
    select: { studentId: true, amountMinor: true, frequency: true, effectiveFrom: true },
  });
  return monthlyTotal(latestPerOwner(rows, (r) => r.studentId));
}

/** Monthly salary cost of all active staff, at today's salaries. */
export async function monthlySalaryTotal(data: TenantScopedClient, today: Date) {
  const rows = await data.staffSalary.findMany({
    where: { effectiveFrom: { lte: today }, staffMember: { status: 'active' } },
    select: { staffMemberId: true, amountMinor: true, frequency: true, effectiveFrom: true },
  });
  return monthlyTotal(latestPerOwner(rows, (r) => r.staffMemberId));
}
