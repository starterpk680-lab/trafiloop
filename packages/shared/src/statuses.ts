/**
 * Status values shared by the API, the worker and the web app.
 * They mirror the PostgreSQL enums in packages/db/prisma/schema.prisma;
 * the db package has a test that fails if the two drift apart.
 */

export const INSTITUTE_TYPES = ['school', 'academy', 'center', 'coaching'] as const;
export type InstituteType = (typeof INSTITUTE_TYPES)[number];

/** The tenant status alone decides whether a workspace can be used. */
export const TENANT_STATUSES = [
  'pending_verification',
  'pending_approval',
  'info_requested',
  'active',
  'rejected',
  'suspended',
] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

export const APPROVAL_STATUSES = [
  'pending_verification',
  'pending',
  'info_requested',
  'approved',
  'rejected',
  'expired',
] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const SUBSCRIPTION_STATUSES = [
  'pending_activation',
  'trialing',
  'active',
  'past_due',
  'grace',
  'expired',
  'cancelled',
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/** `expiring_soon` is not stored: it is worked out from trial_end_at. */
export const TRIAL_STATUSES = [
  'pending_activation',
  'active',
  'expired',
  'converted_to_paid',
  'cancelled',
] as const;
export type TrialStatus = (typeof TRIAL_STATUSES)[number];

export const RESERVATION_STATUSES = ['held', 'assigned', 'released'] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const MEMBERSHIP_STATUSES = ['invited', 'active', 'disabled'] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const ACCOUNT_STATUSES = ['active', 'locked', 'disabled'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

/** Tenant statuses whose users may reach school features (subject to the subscription). */
export const OPERATIONAL_TENANT_STATUSES: readonly TenantStatus[] = ['active'];

/** Subscription statuses that keep full school features open. */
export const OPERATIONAL_SUBSCRIPTION_STATUSES: readonly SubscriptionStatus[] = [
  'trialing',
  'active',
  'grace',
];

/** Days before the trial end at which a school counts as expiring soon. */
export const EXPIRING_SOON_DAYS = 3;

export function isExpiringSoon(trialEndAt: Date, now: Date = new Date()): boolean {
  const msLeft = trialEndAt.getTime() - now.getTime();
  return msLeft > 0 && msLeft <= EXPIRING_SOON_DAYS * 24 * 60 * 60 * 1000;
}
