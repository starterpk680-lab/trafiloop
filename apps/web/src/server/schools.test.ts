import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { TENANT_STATUSES } from '@trafiloop/shared';

vi.mock('server-only', () => ({}));

const { accessForStatus } = await import('./schools');

describe('accessForStatus', () => {
  it('opens only active schools', () => {
    const open = TENANT_STATUSES.filter((status) => accessForStatus(status) === 'open');
    expect(open).toEqual(['active']);
    expect(accessForStatus('pending_approval')).toBe('pending');
    expect(accessForStatus('suspended')).toBe('suspended');
    expect(accessForStatus('rejected')).toBe('rejected');
  });
});

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('openSchool', async () => {
  process.env['APP_BASE_DOMAIN'] ??= 'trafiloop.test';
  const { db } = await import('./db');
  const { findSchoolBySlug, openSchool, SchoolNotOpenError } = await import('./schools');
  const made: string[] = [];

  async function school(status: 'active' | 'pending_approval' | 'suspended' | 'rejected') {
    const slug = `open-${status.slice(0, 4)}-${randomUUID().slice(0, 8)}`;
    made.push(slug);
    const tenant = await db().tenant.create({
      data: {
        name: slug,
        displayName: `Display ${slug}`,
        type: 'academy',
        slug,
        country: 'PK',
        timezone: 'Asia/Karachi',
        currency: 'PKR',
        status,
      },
    });
    return { slug, id: tenant.id };
  }

  afterAll(async () => {
    await db().tenant.deleteMany({ where: { slug: { in: made } } });
    await db().$disconnect();
  });

  it('opens an active school with data limited to it', async () => {
    const mine = await school('active');
    const other = await school('active');
    await db().role.create({ data: { tenantId: other.id, key: 'x', name: 'X' } });

    const { school: found, data } = await openSchool(mine.slug.toUpperCase());
    expect(found.id).toBe(mine.id);
    expect(await data.role.count()).toBe(0);
  });

  it('refuses schools that are not open', async () => {
    const pending = await school('pending_approval');
    const suspended = await school('suspended');
    const rejected = await school('rejected');
    await expect(openSchool(pending.slug)).rejects.toMatchObject({ access: 'pending' });
    await expect(openSchool(suspended.slug)).rejects.toMatchObject({ access: 'suspended' });
    await expect(openSchool(rejected.slug)).rejects.toBeInstanceOf(SchoolNotOpenError);
    expect((await findSchoolBySlug(rejected.slug))?.access).toBe('rejected');
    expect(await findSchoolBySlug('no-such-school-here')).toBeNull();
    expect(await findSchoolBySlug('bad_slug')).toBeNull();
  });
});
