export { seed } from './seed.js';
export { applyMigrations, type SchemaResult } from './migrate.js';
export {
  createPrismaClient,
  parseDatabaseUrl,
  probeDatabase,
  type CreatePrismaClientOptions,
} from './client.js';
export {
  checkSlugAvailability,
  reserveSlug,
  SlugUnavailableError,
  type ReserveSlugOptions,
  type SlugAvailability,
} from './slugs.js';
export {
  scopeToTenant,
  TENANT_OWNED_MODELS,
  TenantScopeError,
  type TenantScopedClient,
} from './tenant-scope.js';
export { Prisma, PrismaClient } from './generated/prisma/client.js';
export * from './generated/prisma/enums.js';
export type * from './generated/prisma/models.js';
export type {
  AuditLog,
  ClassGroup,
  EmailOutbox,
  Invoice,
  Notification,
  Payment,
  PlanPrice,
  SchoolMembership,
  SchoolRegistration,
  Session,
  StaffMember,
  StaffSalary,
  Student,
  StudentFee,
  Subscription,
  SubscriptionPlan,
  Tenant,
  User,
  WebhookEvent,
} from './generated/prisma/client.js';
