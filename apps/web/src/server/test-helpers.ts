import { randomUUID } from 'node:crypto';
import { createPrismaClient, seed, type PrismaClient } from '@trafiloop/db';
import { registrationSchema, type Registration } from '@trafiloop/shared';
import type { MailTransport } from './mail/outbox';

/** Shared setup for tests that use the database. Not imported by the app. */

export const testDbUrl = process.env['DATABASE_URL'];
export const APP_URL = 'https://trafiloop.test';

let client: PrismaClient | undefined;
let seeded = false;

export async function testDb(): Promise<PrismaClient> {
  client ??= createPrismaClient({ url: testDbUrl! });
  if (!seeded) {
    await seed();
    seeded = true;
  }
  return client;
}

export function uniqueSuffix(): string {
  return randomUUID().slice(0, 8);
}

export function registrationInput(overrides: Partial<Record<string, unknown>> = {}): Registration {
  const id = uniqueSuffix();
  return registrationSchema.parse({
    schoolName: `Green Valley International School ${id}`,
    displayName: `Green Valley ${id}`,
    type: 'school',
    country: 'PK',
    stateProvince: 'Punjab',
    city: 'Lahore',
    addressLine: '12 Canal Road',
    schoolPhone: '+92 42 1234567',
    schoolEmail: `office-${id}@example.org`,
    adminName: 'Ayesha Khan',
    adminEmail: `ayesha-${id}@example.org`,
    adminMobile: '+92 300 1234567',
    designation: 'Principal',
    password: 'valid password 123',
    confirmPassword: 'valid password 123',
    slug: `gv-${id}`,
    studentCount: 450,
    campusCount: 1,
    language: 'en',
    currency: 'PKR',
    timezone: 'Asia/Karachi',
    acceptTerms: true,
    acceptPrivacy: true,
    ...overrides,
  });
}

/** Records messages instead of sending them. */
export class FakeTransport implements MailTransport {
  readonly sent: { to: string; subject: string; text: string }[] = [];
  failNext = 0;
  async send(message: { to: string; subject: string; text: string; html: string }) {
    if (this.failNext > 0) {
      this.failNext -= 1;
      throw new Error('SMTP unavailable');
    }
    this.sent.push({ to: message.to, subject: message.subject, text: message.text });
    return `fake-${this.sent.length}`;
  }
}

/** The verification link token from the newest verify email to an address. */
export async function latestVerifyToken(db: PrismaClient, email: string): Promise<string> {
  const row = await db.emailOutbox.findFirstOrThrow({
    where: { toEmail: email, template: 'verify_email' },
    orderBy: { createdAt: 'desc' },
  });
  const link = (row.data as { link: string }).link;
  return new URL(link).searchParams.get('token')!;
}

/** Removes schools made by a test, and their users. */
export async function removeSchools(db: PrismaClient, tenantIds: string[]): Promise<void> {
  if (tenantIds.length === 0) return;
  const regs = await db.schoolRegistration.findMany({
    where: { tenantId: { in: tenantIds } },
    select: { adminUserId: true },
  });
  await db.slugReservation.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await db.payment.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await db.invoice.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await db.emailOutbox.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await db.schoolMembership.deleteMany({ where: { tenantId: { in: tenantIds } } });
  await db.tenant.deleteMany({ where: { id: { in: tenantIds } } });
  await db.user.deleteMany({
    where: { id: { in: regs.map((r) => r.adminUserId) }, isPlatformAdmin: false },
  });
}

/** A Super Admin for tests. Remove with db.user.delete after the schools are gone. */
export async function createTestAdmin(db: PrismaClient) {
  const { hashPassword } = await import('./crypto');
  return db.user.create({
    data: {
      name: 'Test Admin',
      email: `admin-${uniqueSuffix()}@example.org`,
      passwordHash: await hashPassword('admin password 123'),
      emailVerifiedAt: new Date(),
      isPlatformAdmin: true,
    },
  });
}

/** Registers a school and confirms its email, so it waits for a decision. */
export async function verifiedSchool(
  db: PrismaClient,
  overrides: Partial<Record<string, unknown>> = {},
  now?: Date,
) {
  const { registerSchool, verifyEmail } = await import('./services/registration');
  const result = await registerSchool(db, registrationInput(overrides), { appUrl: APP_URL, now });
  await verifyEmail(db, await latestVerifyToken(db, result.email), { appUrl: APP_URL, now });
  const registration = await db.schoolRegistration.findUniqueOrThrow({
    where: { id: result.registrationId },
  });
  return { ...result, version: registration.version };
}
