import mariadb, { type Connection } from 'mariadb';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  ACCOUNT_STATUSES,
  APPROVAL_STATUSES,
  INSTITUTE_TYPES,
  MEMBERSHIP_STATUSES,
  RESERVATION_STATUSES,
  SUBSCRIPTION_STATUSES,
  TENANT_STATUSES,
  TRIAL_STATUSES,
} from '@trafiloop/shared';
import { parseDatabaseUrl } from './client.js';

const url = process.env['DATABASE_URL'];

/**
 * These tests run against a migrated MariaDB or MySQL database and check the
 * rules that live in the database itself. Each test runs inside a transaction
 * that is rolled back, so nothing is left behind.
 */
describe.skipIf(!url)('database rules', () => {
  let conn: Connection;

  beforeAll(async () => {
    conn = await mariadb.createConnection(parseDatabaseUrl(url!));
  });
  afterAll(async () => {
    await conn.end();
  });
  beforeEach(async () => {
    await conn.beginTransaction();
  });
  afterEach(async () => {
    await conn.rollback();
  });

  /** Reads the values of an ENUM column, in order. */
  async function enumValues(table: string, column: string): Promise<string[]> {
    const rows = await conn.query<{ COLUMN_TYPE: string }[]>(
      `SELECT COLUMN_TYPE FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
      [table, column],
    );
    const type = rows[0]?.COLUMN_TYPE ?? '';
    return [...type.matchAll(/'([^']*)'/g)].map((match) => match[1]!);
  }

  /** Runs a statement inside a savepoint and returns the driver error code, if any. */
  async function errorCode(sql: string, params: unknown[] = []): Promise<string | undefined> {
    await conn.query('SAVEPOINT attempt');
    try {
      await conn.query(sql, params);
      await conn.query('RELEASE SAVEPOINT attempt');
      return undefined;
    } catch (error) {
      await conn.query('ROLLBACK TO SAVEPOINT attempt');
      return (error as { code?: string }).code;
    }
  }

  async function newId(): Promise<string> {
    const rows = await conn.query<{ id: string }[]>('SELECT UUID() AS id');
    return rows[0]!.id;
  }

  async function insertTenant(subdomain: string): Promise<string> {
    const id = await newId();
    await conn.query(
      `INSERT INTO tenants (id, name, display_name, type, subdomain, country, timezone, currency, updated_at)
       VALUES (?, 'Test School', 'Test', 'school', ?, 'PK', 'Asia/Karachi', 'PKR', NOW(3))`,
      [id, subdomain],
    );
    return id;
  }

  async function insertPlan(code: string): Promise<string> {
    const id = await newId();
    await conn.query(
      `INSERT INTO subscription_plans (id, code, name, features, updated_at) VALUES (?, ?, 'Test', '{}', NOW(3))`,
      [id, code],
    );
    return id;
  }

  it('keeps database enums in step with the shared status lists', async () => {
    expect(await enumValues('tenants', 'type')).toEqual([...INSTITUTE_TYPES]);
    expect(await enumValues('tenants', 'status')).toEqual([...TENANT_STATUSES]);
    expect(await enumValues('school_registrations', 'approval_status')).toEqual([
      ...APPROVAL_STATUSES,
    ]);
    expect(await enumValues('subscriptions', 'status')).toEqual([...SUBSCRIPTION_STATUSES]);
    expect(await enumValues('subscriptions', 'trial_status')).toEqual([...TRIAL_STATUSES]);
    expect(await enumValues('subdomain_reservations', 'reservation_status')).toEqual([
      ...RESERVATION_STATUSES,
    ]);
    expect(await enumValues('school_memberships', 'status')).toEqual([...MEMBERSHIP_STATUSES]);
    expect(await enumValues('users', 'account_status')).toEqual([...ACCOUNT_STATUSES]);
  });

  it.each([
    'Green',
    'ab',
    '-green',
    'green-',
    'green--valley',
    '12345',
    'green_valley',
    'a'.repeat(31),
  ])('rejects the malformed subdomain %s', async (subdomain) => {
    const code = await errorCode(
      `INSERT INTO subdomain_reservations (id, subdomain) VALUES (UUID(), ?)`,
      [subdomain],
    );
    // A failed CHECK, or "data too long" for names over 30 characters.
    expect(['ER_CONSTRAINT_FAILED', 'ER_DATA_TOO_LONG']).toContain(code);
  });

  it('accepts a well-formed subdomain', async () => {
    const code = await errorCode(
      `INSERT INTO subdomain_reservations (id, subdomain) VALUES (UUID(), 'green-valley2')`,
    );
    expect(code).toBeUndefined();
  });

  it('never lets two reservations hold the same subdomain', async () => {
    const insert = `INSERT INTO subdomain_reservations (id, subdomain) VALUES (UUID(), 'brightfuture')`;
    expect(await errorCode(insert)).toBeUndefined();
    expect(await errorCode(insert)).toBe('ER_DUP_ENTRY');
  });

  it('allows only one open subscription per school', async () => {
    const tenantId = await insertTenant('one-open-sub');
    const planId = await insertPlan('test-plan');
    const insert = `INSERT INTO subscriptions (id, tenant_id, plan_id, status, open_tenant_id, updated_at)
                    VALUES (UUID(), ?, ?, ?, ?, NOW(3))`;

    expect(
      await errorCode(insert, [tenantId, planId, 'pending_activation', tenantId]),
    ).toBeUndefined();
    expect(await errorCode(insert, [tenantId, planId, 'trialing', tenantId])).toBe('ER_DUP_ENTRY');
    // Closed subscriptions do not count, so history can be kept.
    expect(await errorCode(insert, [tenantId, planId, 'expired', null])).toBeUndefined();
    expect(await errorCode(insert, [tenantId, planId, 'cancelled', null])).toBeUndefined();
    // An open subscription must hold the slot, and a closed one must not.
    expect(await errorCode(insert, [tenantId, planId, 'trialing', null])).toBe(
      'ER_CONSTRAINT_FAILED',
    );
    expect(await errorCode(insert, [tenantId, planId, 'expired', tenantId])).toBe(
      'ER_CONSTRAINT_FAILED',
    );
  });

  it('stores emails in lowercase only, one account per email', async () => {
    const insert = `INSERT INTO users (id, name, email, password_hash, updated_at)
                    VALUES (UUID(), 'Admin', ?, 'x', NOW(3))`;
    expect(await errorCode(insert, ['Admin@School.org'])).toBe('ER_CONSTRAINT_FAILED');
    expect(await errorCode(insert, ['admin@school.org'])).toBeUndefined();
    expect(await errorCode(insert, ['admin@school.org'])).toBe('ER_DUP_ENTRY');
  });

  it('refuses a trial that ends before it starts', async () => {
    const tenantId = await insertTenant('bad-trial');
    const planId = await insertPlan('test-plan-2');
    const code = await errorCode(
      `INSERT INTO subscriptions (id, tenant_id, plan_id, open_tenant_id, trial_start_at, trial_end_at, updated_at)
       VALUES (UUID(), ?, ?, ?, NOW(3), NOW(3) - INTERVAL 1 DAY, NOW(3))`,
      [tenantId, planId, tenantId],
    );
    expect(code).toBe('ER_CONSTRAINT_FAILED');
  });
});
