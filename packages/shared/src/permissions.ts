/**
 * Permission catalog and the default roles every new school receives.
 * Seeded into the permissions table; roles are created per school at
 * provisioning time from DEFAULT_ROLE_TEMPLATES.
 */

export const PERMISSIONS = {
  'school.view': 'See the school dashboard',
  'settings.view': 'See school settings',
  'settings.update': 'Change school settings and branding',
  'members.view': 'See staff accounts and roles',
  'members.manage': 'Invite, change and disable staff accounts',
  'roles.manage': 'Create and change roles and their permissions',
  'billing.view': 'See the subscription, invoices and payments',
  'billing.manage': 'Change the plan and pay invoices',
  'audit.view': 'See the school audit history',
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

export const PERMISSION_KEYS = Object.keys(PERMISSIONS) as PermissionKey[];

export interface RoleTemplate {
  key: string;
  name: string;
  permissions: readonly PermissionKey[];
}

export const DEFAULT_ROLE_TEMPLATES: readonly RoleTemplate[] = [
  { key: 'school_owner', name: 'School Owner', permissions: PERMISSION_KEYS },
  {
    key: 'admin',
    name: 'Administrator',
    permissions: [
      'school.view',
      'settings.view',
      'settings.update',
      'members.view',
      'members.manage',
      'billing.view',
      'audit.view',
    ],
  },
  {
    key: 'accountant',
    name: 'Accountant',
    permissions: ['school.view', 'billing.view', 'billing.manage'],
  },
  { key: 'teacher', name: 'Teacher', permissions: ['school.view'] },
];

/** Role given to the administrator who registered the school. */
export const OWNER_ROLE_KEY = 'school_owner';
