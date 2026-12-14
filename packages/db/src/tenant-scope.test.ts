import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrismaClient } from './client.js';
import { scopeToTenant, TenantScopeError } from './tenant-scope.js';

const url = process.env['DATABASE_URL'];

describe.skipIf(!url)('school-scoped data access', () => {
  const prisma = url ? createPrismaClient({ url }) : undefined;
  const db = prisma!;
  const ids = { a: '', b: '', roleA: '', roleB: '' };

  async function makeSchool(label: string) {
    const slug = `scope-${label}-${randomUUID().slice(0, 8)}`;
    const tenant = await db.tenant.create({
      data: {
        name: slug,
        displayName: slug,
        type: 'school',
        slug,
        country: 'PK',
        timezone: 'Asia/Karachi',
        currency: 'PKR',
      },
    });
    const role = await db.role.create({
      data: { tenantId: tenant.id, key: 'teacher', name: 'Teacher' },
    });
    return { tenantId: tenant.id, roleId: role.id };
  }

  beforeAll(async () => {
    const a = await makeSchool('a');
    const b = await makeSchool('b');
    Object.assign(ids, { a: a.tenantId, b: b.tenantId, roleA: a.roleId, roleB: b.roleId });
  });

  afterAll(async () => {
    await db.tenant.deleteMany({ where: { id: { in: [ids.a, ids.b] } } });
    await db.$disconnect();
  });

  const schoolA = () => scopeToTenant(db, ids.a);

  it('lists only its own school rows', async () => {
    const roles = await schoolA().role.findMany({ where: { key: 'teacher' } });
    expect(roles.map((r) => r.id)).toEqual([ids.roleA]);
    expect(await schoolA().role.count()).toBe(1);
  });

  it('cannot read another school row by its id', async () => {
    expect(await schoolA().role.findUnique({ where: { id: ids.roleB } })).toBeNull();
    expect(await schoolA().role.findFirst({ where: { id: ids.roleB } })).toBeNull();
  });

  it('cannot change or delete another school row by its id', async () => {
    await expect(
      schoolA().role.update({ where: { id: ids.roleB }, data: { name: 'Changed' } }),
    ).rejects.toThrow();
    await expect(schoolA().role.delete({ where: { id: ids.roleB } })).rejects.toThrow();
    const many = await schoolA().role.updateMany({
      where: { id: ids.roleB },
      data: { name: 'Changed' },
    });
    expect(many.count).toBe(0);
    const untouched = await db.role.findUniqueOrThrow({ where: { id: ids.roleB } });
    expect(untouched.name).toBe('Teacher');
  });

  it('refuses queries that name another school', async () => {
    await expect(schoolA().role.findMany({ where: { tenantId: ids.b } })).rejects.toBeInstanceOf(
      TenantScopeError,
    );
    await expect(
      schoolA().role.create({ data: { tenantId: ids.b, key: 'x', name: 'X' } }),
    ).rejects.toBeInstanceOf(TenantScopeError);
    await expect(schoolA().tenant.findUnique({ where: { id: ids.b } })).rejects.toBeInstanceOf(
      TenantScopeError,
    );
  });

  it('stamps new rows with its own school', async () => {
    const role = await schoolA().role.create({
      data: { key: 'accountant', name: 'Accountant' } as never,
    });
    expect(role.tenantId).toBe(ids.a);
  });

  it('sees only its own school record', async () => {
    const schools = await schoolA().tenant.findMany();
    expect(schools.map((t) => t.id)).toEqual([ids.a]);
  });

  it('cannot reach platform data', async () => {
    await expect(schoolA().user.findMany()).rejects.toBeInstanceOf(TenantScopeError);
    await expect(schoolA().subscriptionPlan.findMany()).rejects.toBeInstanceOf(TenantScopeError);
  });
});
