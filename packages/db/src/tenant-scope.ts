import type { PrismaClient } from './generated/prisma/client.js';

/**
 * Models that belong to one school. A scoped client only reads and writes
 * the rows of its own school in these.
 */
export const TENANT_OWNED_MODELS = [
  'TenantProfile',
  'TenantSettings',
  'SlugReservation',
  'SchoolRegistration',
  'SchoolMembership',
  'Role',
  'Session',
  'Subscription',
  'SubscriptionEvent',
  'Invoice',
  'Payment',
  'EmailOutbox',
  'Notification',
  'AuditLog',
  'ClassGroup',
  'Student',
  'StudentFee',
  'StaffMember',
  'StaffSalary',
] as const;

const OWNED = new Set<string>(TENANT_OWNED_MODELS);

const FILTERED = new Set([
  'findUnique',
  'findUniqueOrThrow',
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
  'update',
  'updateMany',
  'updateManyAndReturn',
  'delete',
  'deleteMany',
]);
const CREATES = new Set(['create', 'createMany', 'createManyAndReturn']);

/** Thrown when scoped code tries to reach data outside its school. */
export class TenantScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TenantScopeError';
  }
}

type Args = Record<string, unknown>;

function withTenant(where: unknown, field: string, tenantId: string): Args {
  const existing = (where ?? {}) as Args;
  if (field in existing && existing[field] !== tenantId) {
    throw new TenantScopeError('A query named a different school than the one it is scoped to.');
  }
  return { ...existing, [field]: tenantId };
}

function stampData(data: unknown, tenantId: string): unknown {
  if (Array.isArray(data)) return data.map((row) => stampData(row, tenantId));
  const row = (data ?? {}) as Args;
  if ('tenant' in row) {
    throw new TenantScopeError('Scoped writes set the school themselves; do not pass `tenant`.');
  }
  if ('tenantId' in row && row['tenantId'] !== tenantId) {
    throw new TenantScopeError('A write named a different school than the one it is scoped to.');
  }
  return { ...row, tenantId };
}

/**
 * Returns a client that only sees one school's data. Every query on a
 * school-owned model is limited to that school, and new rows are stamped
 * with it, so changing an id in a URL or a request cannot reach another
 * school's rows. The Tenant model shows only the school itself. Platform
 * models (plans, users, settings) are not reachable from a scoped client:
 * use the unscoped client for those, deliberately.
 *
 * Nested writes into other models are not checked, so scoped code writes
 * each model directly.
 */
export function scopeToTenant(prisma: PrismaClient, tenantId: string) {
  if (!tenantId) throw new TenantScopeError('A school id is required.');
  return prisma.$extends({
    name: 'tenant-scope',
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const a = { ...(args as Args) };
          if (model === 'Tenant') {
            if (!FILTERED.has(operation)) {
              throw new TenantScopeError(`A scoped client cannot ${operation} schools.`);
            }
            a['where'] = withTenant(a['where'], 'id', tenantId);
            return query(a);
          }
          if (!OWNED.has(model)) {
            throw new TenantScopeError(
              `${model} is platform data and is not reachable from a school-scoped client.`,
            );
          }
          if (FILTERED.has(operation)) {
            a['where'] = withTenant(a['where'], 'tenantId', tenantId);
          } else if (CREATES.has(operation)) {
            a['data'] = stampData(a['data'], tenantId);
          } else if (operation === 'upsert') {
            a['where'] = withTenant(a['where'], 'tenantId', tenantId);
            a['create'] = stampData(a['create'], tenantId);
          } else {
            throw new TenantScopeError(`${operation} is not allowed on a scoped client.`);
          }
          return query(a);
        },
      },
    },
  });
}

export type TenantScopedClient = ReturnType<typeof scopeToTenant>;
