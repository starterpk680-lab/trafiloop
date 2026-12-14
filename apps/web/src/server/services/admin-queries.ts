import type { Prisma, PrismaClient } from '@trafiloop/db';
import { DAY_MS } from '../format';

export const SCHOOL_VIEWS = [
  'pending',
  'info_requested',
  'approved',
  'rejected',
  'unverified',
  'all',
] as const;
export type SchoolView = (typeof SCHOOL_VIEWS)[number];
export const SCHOOL_SORTS = ['newest', 'oldest', 'name', 'students'] as const;
export type SchoolSort = (typeof SCHOOL_SORTS)[number];

export interface SchoolListQuery {
  view: SchoolView;
  q?: string;
  country?: string;
  type?: string;
  from?: Date;
  to?: Date;
  sort: SchoolSort;
  page: number;
  pageSize: number;
}

const pick = <T extends readonly string[]>(
  list: T,
  value: string | undefined,
  fallback: T[number],
): T[number] =>
  (list as readonly string[]).includes(value ?? '') ? (value as T[number]) : fallback;

/** Reads list filters from a URL's query string, ignoring anything unexpected. */
export function parseSchoolListQuery(
  params: Record<string, string | string[] | undefined>,
): SchoolListQuery {
  const one = (key: string) => {
    const v = params[key];
    return (Array.isArray(v) ? v[0] : v)?.slice(0, 200);
  };
  const date = (key: string, endOfDay = false) => {
    const v = one(key);
    if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
    const d = new Date(`${v}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return undefined;
    return endOfDay ? new Date(d.getTime() + DAY_MS) : d;
  };
  const page = Math.max(1, Math.min(10_000, Number.parseInt(one('page') ?? '1', 10) || 1));
  const size = Number.parseInt(one('size') ?? '25', 10);
  return {
    view: pick(SCHOOL_VIEWS, one('view'), 'pending'),
    q: one('q')?.trim() || undefined,
    country: /^[A-Z]{2}$/.test(one('country') ?? '') ? one('country') : undefined,
    type: ['school', 'academy', 'center', 'coaching'].includes(one('type') ?? '')
      ? one('type')
      : undefined,
    from: date('from'),
    to: date('to', true),
    sort: pick(SCHOOL_SORTS, one('sort'), 'newest'),
    page,
    pageSize: [10, 25, 50, 100].includes(size) ? size : 25,
  };
}

function where(query: SchoolListQuery): Prisma.SchoolRegistrationWhereInput {
  const status: Record<SchoolView, Prisma.SchoolRegistrationWhereInput> = {
    pending: { approvalStatus: 'pending' },
    info_requested: { approvalStatus: 'info_requested' },
    approved: { approvalStatus: 'approved' },
    rejected: { approvalStatus: 'rejected' },
    unverified: { approvalStatus: 'pending_verification' },
    all: {},
  };
  const and: Prisma.SchoolRegistrationWhereInput[] = [status[query.view]];
  if (query.q) {
    and.push({
      OR: [
        { schoolName: { contains: query.q } },
        { administratorName: { contains: query.q } },
        { administratorEmail: { contains: query.q.toLowerCase() } },
        { requestedSlug: { contains: query.q.toLowerCase() } },
        { city: { contains: query.q } },
      ],
    });
  }
  if (query.country) and.push({ country: query.country });
  if (query.type) and.push({ tenant: { type: query.type as never } });
  if (query.from || query.to) and.push({ createdAt: { gte: query.from, lt: query.to } });
  return { AND: and };
}

const orderBy: Record<SchoolSort, Prisma.SchoolRegistrationOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  name: { schoolName: 'asc' },
  students: { studentCount: 'desc' },
};

const listSelect = {
  id: true,
  schoolName: true,
  administratorName: true,
  administratorEmail: true,
  phone: true,
  country: true,
  city: true,
  requestedSlug: true,
  studentCount: true,
  approvalStatus: true,
  createdAt: true,
  reviewedAt: true,
  tenant: {
    select: {
      id: true,
      type: true,
      status: true,
      slug: true,
      subscriptions: {
        select: {
          status: true,
          trialEndAt: true,
          currentPeriodEnd: true,
          plan: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' as const },
        take: 1,
      },
    },
  },
} satisfies Prisma.SchoolRegistrationSelect;

export async function listSchools(db: PrismaClient, query: SchoolListQuery) {
  const filter = where(query);
  const [rows, total] = await Promise.all([
    db.schoolRegistration.findMany({
      where: filter,
      orderBy: orderBy[query.sort],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: listSelect,
    }),
    db.schoolRegistration.count({ where: filter }),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / query.pageSize)) };
}

/** Every matching row, for CSV export, capped to keep the request short. */
export async function exportSchools(db: PrismaClient, query: SchoolListQuery, cap = 5000) {
  return db.schoolRegistration.findMany({
    where: where(query),
    orderBy: orderBy[query.sort],
    take: cap,
    select: listSelect,
  });
}

export async function dashboardStats(db: PrismaClient, now = new Date()) {
  const soon = new Date(now.getTime() + 3 * DAY_MS);
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const [byStatus, trialing, expiringSoon, expired, paying, newThisWeek, unverified] =
    await Promise.all([
      db.schoolRegistration.groupBy({ by: ['approvalStatus'], _count: { _all: true } }),
      db.subscription.count({ where: { status: 'trialing' } }),
      db.subscription.count({ where: { status: 'trialing', trialEndAt: { gt: now, lte: soon } } }),
      db.subscription.count({ where: { status: { in: ['expired', 'grace'] } } }),
      db.subscription.count({ where: { status: 'active' } }),
      db.schoolRegistration.count({ where: { createdAt: { gte: weekAgo } } }),
      db.schoolRegistration.count({ where: { approvalStatus: 'pending_verification' } }),
    ]);
  const count = (status: string) =>
    byStatus.find((r) => r.approvalStatus === status)?._count._all ?? 0;
  return {
    pending: count('pending'),
    infoRequested: count('info_requested'),
    approved: count('approved'),
    rejected: count('rejected'),
    unverified,
    trialing,
    expiringSoon,
    expired,
    paying,
    newThisWeek,
  };
}

export async function schoolDetail(db: PrismaClient, registrationId: string) {
  return db.schoolRegistration.findUnique({
    where: { id: registrationId },
    include: {
      reviewedBy: { select: { name: true, email: true } },
      notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
      adminUser: {
        select: {
          id: true,
          name: true,
          email: true,
          mobile: true,
          emailVerifiedAt: true,
          lastLoginAt: true,
        },
      },
      tenant: {
        include: {
          profile: true,
          settings: true,
          subscriptions: {
            include: { plan: true, events: { orderBy: { createdAt: 'desc' }, take: 20 } },
            orderBy: { createdAt: 'desc' },
          },
          invoices: { orderBy: { createdAt: 'desc' }, take: 20 },
        },
      },
    },
  });
}

export async function auditTrail(
  db: PrismaClient,
  filter: {
    entityId?: string;
    tenantId?: string;
    action?: string;
    page?: number;
    pageSize?: number;
  },
) {
  const pageSize = filter.pageSize ?? 50;
  const page = Math.max(1, filter.page ?? 1);
  const whereClause: Prisma.AuditLogWhereInput = {
    ...(filter.entityId || filter.tenantId
      ? {
          OR: [
            filter.entityId ? { entityId: filter.entityId } : {},
            filter.tenantId ? { tenantId: filter.tenantId } : {},
          ].filter((x) => Object.keys(x).length),
        }
      : {}),
    ...(filter.action ? { action: { startsWith: filter.action } } : {}),
  };
  const [rows, total] = await Promise.all([
    db.auditLog.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        actor: { select: { name: true, email: true } },
        tenant: { select: { displayName: true, slug: true } },
      },
    }),
    db.auditLog.count({ where: whereClause }),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function trialMonitor(
  db: PrismaClient,
  status: 'trialing' | 'grace' | 'expired' | 'active' | 'all',
) {
  return db.subscription.findMany({
    where: status === 'all' ? { status: { not: 'pending_activation' } } : { status },
    orderBy: [{ trialEndAt: 'asc' }, { currentPeriodEnd: 'asc' }],
    take: 200,
    include: {
      plan: { select: { name: true } },
      tenant: {
        select: {
          id: true,
          displayName: true,
          slug: true,
          country: true,
          timezone: true,
          registrations: {
            select: { id: true, administratorEmail: true },
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
      },
    },
  });
}
