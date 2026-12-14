import pg from 'pg';
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
import {
  APPROVAL_STATUSES,
  INSTITUTE_TYPES,
  MEMBERSHIP_STATUSES,
  RESERVATION_STATUSES,
  SUBSCRIPTION_STATUSES,
  TENANT_STATUSES,
  TRIAL_STATUSES,
  ACCOUNT_STATUSES,
} from '@trafiloop/shared';

const url = process.env['DATABASE_URL'];

/**
 * These tests run against a migrated PostgreSQL database and check the rules
 * that live in the database itself. Each test runs inside a transaction that
 * is rolled back, so nothing is left behind.
 */
describe.skipIf(!url)('database rules', () => {
  const client = new pg.Client({ connectionString: url });

  beforeAll(async () => {
    await client.connect();
  });
  afterAll(async () => {
    await client.end();
  });
  beforeEach(async () => {
    await client.query('BEGIN');
  });
  afterEach(async () => {
    await client.query('ROLLBACK');
  });

  async function enumValues(typeName: string): Promise<string[]> {
    const result = await client.query<{ value: string }>(
      `SELECT e.enumlabel AS value FROM pg_enum e
       JOIN pg_type t ON t.oid = e.enumtypid
       WHERE t.typname = $1 ORDER BY e.enumsortorder`,
      [typeName],
    );
    return result.rows.map((row) => row.value);
  }

  /** Runs a statement inside a savepoint and returns the PostgreSQL error code, if any. */
  async function errorCode(sql: string, params: unknown[] = []): Promise<string | undefined> {
    await client.query('SAVEPOINT attempt');
    try {
      await client.query(sql, params);
      await client.query('RELEASE SAVEPOINT attempt');
      return undefined;
    } catch (error) {
      await client.query('ROLLBACK TO SAVEPOINT attempt');
      return (error as { code?: string }).code;
    }
  }

  async function insertTenant(subdomain: string): Promise<string> {
    const result = await client.query<{ id: string }>(
      `INSERT INTO tenants (id, name, display_name, type, subdomain, country, timezone, currency, updated_at)
       VALUES (gen_random_uuid(), 'Test School', 'Test', 'school', $1, 'PK', 'Asia/Karachi', 'PKR', now())
       RETURNING id`,
      [subdomain],
    );
    return result.rows[0]!.id;
  }

  it('keeps database enums in step with the shared status lists', async () => {
    expect(await enumValues('institute_type')).toEqual([...INSTITUTE_TYPES]);
    expect(await enumValues('tenant_status')).toEqual([...TENANT_STATUSES]);
    expect(await enumValues('approval_status')).toEqual([...APPROVAL_STATUSES]);
    expect(await enumValues('subscription_status')).toEqual([...SUBSCRIPTION_STATUSES]);
    expect(await enumValues('trial_status')).toEqual([...TRIAL_STATUSES]);
    expect(await enumValues('reservation_status')).toEqual([...RESERVATION_STATUSES]);
    expect(await enumValues('membership_status')).toEqual([...MEMBERSHIP_STATUSES]);
    expect(await enumValues('account_status')).toEqual([...ACCOUNT_STATUSES]);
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
      `INSERT INTO subdomain_reservations (id, subdomain) VALUES (gen_random_uuid(), $1)`,
      [subdomain],
    );
    // check_violation, or string_data_right_truncation for names over 30 characters
    expect(['23514', '22001']).toContain(code);
  });

  it('accepts a well-formed subdomain', async () => {
    const code = await errorCode(
      `INSERT INTO subdomain_reservations (id, subdomain) VALUES (gen_random_uuid(), 'green-valley2')`,
    );
    expect(code).toBeUndefined();
  });

  it('never lets two reservations hold the same subdomain', async () => {
    const insert = `INSERT INTO subdomain_reservations (id, subdomain) VALUES (gen_random_uuid(), 'brightfuture')`;
    expect(await errorCode(insert)).toBeUndefined();
    expect(await errorCode(insert)).toBe('23505'); // unique_violation
  });

  it('allows only one open subscription per school', async () => {
    const tenantId = await insertTenant('one-open-sub');
    const plan = await client.query<{ id: string }>(
      `INSERT INTO subscription_plans (id, code, name, updated_at)
       VALUES (gen_random_uuid(), 'test-plan', 'Test', now()) RETURNING id`,
    );
    const planId = plan.rows[0]!.id;
    const insert = `INSERT INTO subscriptions (id, tenant_id, plan_id, status, updated_at)
                    VALUES (gen_random_uuid(), $1, $2, $3, now())`;

    expect(await errorCode(insert, [tenantId, planId, 'pending_activation'])).toBeUndefined();
    expect(await errorCode(insert, [tenantId, planId, 'trialing'])).toBe('23505');
    // Closed subscriptions do not count, so history can be kept.
    expect(await errorCode(insert, [tenantId, planId, 'expired'])).toBeUndefined();
    expect(await errorCode(insert, [tenantId, planId, 'cancelled'])).toBeUndefined();
  });

  it('stores emails in lowercase only', async () => {
    const insert = `INSERT INTO users (id, name, email, password_hash, updated_at)
                    VALUES (gen_random_uuid(), 'Admin', $1, 'x', now())`;
    expect(await errorCode(insert, ['Admin@School.org'])).toBe('23514');
    expect(await errorCode(insert, ['admin@school.org'])).toBeUndefined();
    expect(await errorCode(insert, ['admin@school.org'])).toBe('23505');
  });

  it('refuses a trial that ends before it starts', async () => {
    const tenantId = await insertTenant('bad-trial');
    const plan = await client.query<{ id: string }>(
      `INSERT INTO subscription_plans (id, code, name, updated_at)
       VALUES (gen_random_uuid(), 'test-plan-2', 'Test', now()) RETURNING id`,
    );
    const code = await errorCode(
      `INSERT INTO subscriptions (id, tenant_id, plan_id, trial_start_at, trial_end_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, now(), now() - interval '1 day', now())`,
      [tenantId, plan.rows[0]!.id],
    );
    expect(code).toBe('23514');
  });
});
