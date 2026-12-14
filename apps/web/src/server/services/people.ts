import type { TenantScopedClient } from '@trafiloop/db';
import { applyRaise, PAY_FREQUENCIES, toMinor, type Raise } from '@trafiloop/shared';
import { z } from 'zod';
import { audit, type RequestContext } from '../messages';

/**
 * Students with their own fees, and staff with their own salaries. Every
 * function takes a client scoped to one school, so ids from a form or a URL
 * can only ever reach that school's rows.
 *
 * Fees and salaries are never overwritten. Each change is a new row that
 * applies from a date, which keeps the full history and lets a raise be
 * entered before the day it starts.
 */

type Actor = RequestContext & { userId: string; tenantId: string; currency: string };

export class PeopleError extends Error {
  constructor(
    readonly problem:
      'not_found' | 'duplicate_number' | 'duplicate_class' | 'bad_amount' | 'nothing_to_raise',
    readonly field?: string,
  ) {
    super(problem);
    this.name = 'PeopleError';
  }
}

export const PEOPLE_MESSAGES: Record<PeopleError['problem'], string> = {
  not_found: 'That record no longer exists.',
  duplicate_number: 'Another record already uses this number.',
  duplicate_class: 'A class with this name already exists.',
  bad_amount: 'Enter the amount as a number, like 2500 or 2500.50.',
  nothing_to_raise: 'No one in this group has an amount to raise yet.',
};

// ---------- dates ----------

/** A calendar date typed in a form ("2027-04-01") as a UTC midnight. */
export function parseDay(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

/** Today in the school's time zone, as a UTC midnight to compare with stored dates. */
export function todayIn(timeZone: string, now = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return new Date(`${parts}T00:00:00.000Z`);
}

export function dayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The row in force on `day`: the latest effective date on or before it. */
export function amountOn<T extends { effectiveFrom: Date }>(rows: T[], day: Date): T | null {
  let best: T | null = null;
  for (const row of rows) {
    if (row.effectiveFrom <= day && (!best || row.effectiveFrom > best.effectiveFrom)) best = row;
  }
  return best;
}

/** The earliest change dated after `day`, if one is waiting. */
export function nextChange<T extends { effectiveFrom: Date }>(rows: T[], day: Date): T | null {
  let best: T | null = null;
  for (const row of rows) {
    if (row.effectiveFrom > day && (!best || row.effectiveFrom < best.effectiveFrom)) best = row;
  }
  return best;
}

// ---------- shared form pieces ----------

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullish();
const day = z
  .string()
  .trim()
  .refine((v) => parseDay(v) !== null, 'Enter a date')
  .transform((v) => parseDay(v)!);
const optionalDay = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === '') return null;
    const parsed = parseDay(v);
    if (!parsed) ctx.addIssue({ code: 'custom', message: 'Enter a date' });
    return parsed;
  })
  .nullish();

export const payChangeSchema = z.object({
  amount: z.string().trim().min(1, 'Enter an amount'),
  frequency: z.enum(PAY_FREQUENCIES).default('monthly'),
  effectiveFrom: day,
  reason: optional(300),
});

function minorOrThrow(amount: string, currency: string): bigint {
  const minor = toMinor(amount, currency);
  if (minor === null) throw new PeopleError('bad_amount', 'amount');
  return minor;
}

function isUnique(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 'P2002'
  );
}

// ---------- classes ----------

export async function createClassGroup(data: TenantScopedClient, name: string, actor: Actor) {
  const clean = z.string().trim().min(1).max(120).parse(name);
  try {
    const group = await data.classGroup.create({
      data: { name: clean, tenantId: actor.tenantId },
    });
    await audit(
      data as never,
      {
        actorUserId: actor.userId,
        tenantId: actor.tenantId,
        action: 'class.created',
        entityType: 'class_group',
        entityId: group.id,
        after: group,
      },
      actor,
    );
    return group;
  } catch (error) {
    if (isUnique(error)) throw new PeopleError('duplicate_class', 'name');
    throw error;
  }
}

async function checkClass(data: TenantScopedClient, id: string | null | undefined) {
  if (!id) return null;
  const group = await data.classGroup.findFirst({ where: { id } });
  if (!group) throw new PeopleError('not_found', 'classGroupId');
  return group.id;
}

// ---------- students ----------

export const studentSchema = z.object({
  admissionNumber: z.string().trim().min(1, 'Enter an admission number').max(40),
  fullName: z.string().trim().min(2, 'Enter the student’s name').max(160),
  classGroupId: optional(36),
  guardianName: optional(160),
  guardianPhone: optional(32),
  guardianEmail: z
    .string()
    .trim()
    .max(254)
    .transform((v) => (v === '' ? null : v.toLowerCase()))
    .pipe(z.email('Enter a valid email').nullable())
    .nullish(),
  dateOfBirth: optionalDay,
  admittedOn: day,
  notes: optional(2000),
});

export const newStudentSchema = studentSchema.extend({
  fee: payChangeSchema.omit({ effectiveFrom: true, reason: true }),
});

export async function createStudent(
  data: TenantScopedClient,
  input: z.input<typeof newStudentSchema>,
  actor: Actor,
) {
  const parsed = newStudentSchema.parse(input);
  const amountMinor = minorOrThrow(parsed.fee.amount, actor.currency);
  const classGroupId = await checkClass(data, parsed.classGroupId);
  try {
    return await data.$transaction(async (tx) => {
      const { fee, ...fields } = parsed;
      const student = await tx.student.create({
        data: { ...fields, classGroupId, tenantId: actor.tenantId },
      });
      await tx.studentFee.create({
        data: {
          tenantId: actor.tenantId,
          studentId: student.id,
          amountMinor,
          currency: actor.currency,
          frequency: fee.frequency,
          effectiveFrom: parsed.admittedOn,
          reason: 'Fee at admission',
          createdById: actor.userId,
        },
      });
      await audit(
        tx as never,
        {
          actorUserId: actor.userId,
          tenantId: actor.tenantId,
          action: 'student.created',
          entityType: 'student',
          entityId: student.id,
          after: { ...student, feeMinor: amountMinor.toString() },
        },
        actor,
      );
      return student;
    });
  } catch (error) {
    if (isUnique(error)) throw new PeopleError('duplicate_number', 'admissionNumber');
    throw error;
  }
}

export async function updateStudent(
  data: TenantScopedClient,
  id: string,
  input: z.input<typeof studentSchema> & { status?: string; leftOn?: string },
  actor: Actor,
) {
  const parsed = studentSchema
    .extend({
      status: z.enum(['active', 'withdrawn', 'graduated']).default('active'),
      leftOn: optionalDay,
    })
    .parse(input);
  const before = await data.student.findFirst({ where: { id } });
  if (!before) throw new PeopleError('not_found');
  const classGroupId = await checkClass(data, parsed.classGroupId);
  try {
    const after = await data.student.update({
      where: { id },
      data: {
        ...parsed,
        classGroupId,
        leftOn: parsed.status === 'active' ? null : (parsed.leftOn ?? before.leftOn ?? new Date()),
      },
    });
    await audit(
      data as never,
      {
        actorUserId: actor.userId,
        tenantId: actor.tenantId,
        action: 'student.updated',
        entityType: 'student',
        entityId: id,
        before,
        after,
      },
      actor,
    );
    return after;
  } catch (error) {
    if (isUnique(error)) throw new PeopleError('duplicate_number', 'admissionNumber');
    throw error;
  }
}

/**
 * Sets one student's fee from a date. A second change on the same date
 * corrects that day's amount instead of adding another row.
 */
export async function setStudentFee(
  data: TenantScopedClient,
  studentId: string,
  input: z.input<typeof payChangeSchema>,
  actor: Actor,
) {
  const parsed = payChangeSchema.parse(input);
  const amountMinor = minorOrThrow(parsed.amount, actor.currency);
  const student = await data.student.findFirst({ where: { id: studentId } });
  if (!student) throw new PeopleError('not_found');
  const row = await data.studentFee.upsert({
    where: { studentId_effectiveFrom: { studentId, effectiveFrom: parsed.effectiveFrom } },
    create: {
      tenantId: actor.tenantId,
      studentId,
      amountMinor,
      currency: actor.currency,
      frequency: parsed.frequency,
      effectiveFrom: parsed.effectiveFrom,
      reason: parsed.reason ?? null,
      createdById: actor.userId,
    },
    update: {
      amountMinor,
      frequency: parsed.frequency,
      reason: parsed.reason ?? null,
      createdById: actor.userId,
    },
  });
  await audit(
    data as never,
    {
      actorUserId: actor.userId,
      tenantId: actor.tenantId,
      action: 'student.fee_set',
      entityType: 'student',
      entityId: studentId,
      after: { ...row, amountMinor: row.amountMinor.toString() },
    },
    actor,
  );
  return row;
}

export const raiseSchema = z
  .object({
    kind: z.enum(['percent', 'fixed']),
    value: z.string().trim().min(1, 'Enter how much to raise by'),
    effectiveFrom: day,
    reason: optional(300),
    classGroupId: optional(36),
  })
  .superRefine((v, ctx) => {
    if (v.kind === 'percent') {
      const n = Number(v.value);
      if (!Number.isFinite(n) || n <= -100 || n > 1000)
        ctx.addIssue({ code: 'custom', path: ['value'], message: 'Enter a percentage like 10' });
    }
  });

function toRaise(kind: 'percent' | 'fixed', value: string, currency: string): Raise {
  if (kind === 'percent') return { kind, value: Number(value) };
  const negative = value.startsWith('-');
  const minor = minorOrThrow(negative ? value.slice(1) : value, currency);
  return { kind, minor: negative ? -minor : minor };
}

/**
 * Raises the fee of every active student, or of one class, from a date. The
 * new fee is worked out from the fee in force the day before, so running the
 * same raise twice gives the same result instead of raising twice.
 */
export async function raiseStudentFees(
  data: TenantScopedClient,
  input: z.input<typeof raiseSchema>,
  actor: Actor,
): Promise<{ changed: number }> {
  const parsed = raiseSchema.parse(input);
  const raise = toRaise(parsed.kind, parsed.value, actor.currency);
  const classGroupId = await checkClass(data, parsed.classGroupId);
  const dayBefore = new Date(parsed.effectiveFrom.getTime() - 86_400_000);
  const students = await data.student.findMany({
    where: { status: 'active', ...(classGroupId ? { classGroupId } : {}) },
    include: { fees: { where: { effectiveFrom: { lte: dayBefore } } } },
  });
  const changes = students.flatMap((s) => {
    const base = amountOn(s.fees, dayBefore);
    return base ? [{ studentId: s.id, base }] : [];
  });
  if (changes.length === 0) throw new PeopleError('nothing_to_raise');

  await data.$transaction(
    async (tx) => {
      for (const { studentId, base } of changes) {
        const amountMinor = applyRaise(base.amountMinor, raise);
        await tx.studentFee.upsert({
          where: { studentId_effectiveFrom: { studentId, effectiveFrom: parsed.effectiveFrom } },
          create: {
            tenantId: actor.tenantId,
            studentId,
            amountMinor,
            currency: base.currency,
            frequency: base.frequency,
            effectiveFrom: parsed.effectiveFrom,
            reason: parsed.reason ?? null,
            createdById: actor.userId,
          },
          update: { amountMinor, reason: parsed.reason ?? null, createdById: actor.userId },
        });
      }
      await audit(
        tx as never,
        {
          actorUserId: actor.userId,
          tenantId: actor.tenantId,
          action: 'student.fees_raised',
          entityType: 'class_group',
          entityId: classGroupId,
          metadata: {
            kind: parsed.kind,
            value: parsed.value,
            effectiveFrom: dayString(parsed.effectiveFrom),
            students: changes.length,
          },
        },
        actor,
      );
    },
    { timeout: 60_000 },
  );
  return { changed: changes.length };
}

// ---------- staff ----------

export const staffSchema = z.object({
  employeeNumber: z.string().trim().min(1, 'Enter an employee number').max(40),
  fullName: z.string().trim().min(2, 'Enter the name').max(160),
  designation: z.string().trim().min(2, 'Enter the job title').max(120),
  department: optional(120),
  email: z
    .string()
    .trim()
    .max(254)
    .transform((v) => (v === '' ? null : v.toLowerCase()))
    .pipe(z.email('Enter a valid email').nullable())
    .nullish(),
  phone: optional(32),
  joinedOn: day,
  notes: optional(2000),
});

export const newStaffSchema = staffSchema.extend({
  salary: payChangeSchema.omit({ effectiveFrom: true, reason: true }),
});

export async function createStaffMember(
  data: TenantScopedClient,
  input: z.input<typeof newStaffSchema>,
  actor: Actor,
) {
  const parsed = newStaffSchema.parse(input);
  const amountMinor = minorOrThrow(parsed.salary.amount, actor.currency);
  try {
    return await data.$transaction(async (tx) => {
      const { salary, ...fields } = parsed;
      const member = await tx.staffMember.create({
        data: { ...fields, tenantId: actor.tenantId },
      });
      await tx.staffSalary.create({
        data: {
          tenantId: actor.tenantId,
          staffMemberId: member.id,
          amountMinor,
          currency: actor.currency,
          frequency: salary.frequency,
          effectiveFrom: parsed.joinedOn,
          reason: 'Salary on joining',
          createdById: actor.userId,
        },
      });
      await audit(
        tx as never,
        {
          actorUserId: actor.userId,
          tenantId: actor.tenantId,
          action: 'staff.created',
          entityType: 'staff_member',
          entityId: member.id,
          after: member,
        },
        actor,
      );
      return member;
    });
  } catch (error) {
    if (isUnique(error)) throw new PeopleError('duplicate_number', 'employeeNumber');
    throw error;
  }
}

export async function updateStaffMember(
  data: TenantScopedClient,
  id: string,
  input: z.input<typeof staffSchema> & { status?: string; leftOn?: string },
  actor: Actor,
) {
  const parsed = staffSchema
    .extend({ status: z.enum(['active', 'left']).default('active'), leftOn: optionalDay })
    .parse(input);
  const before = await data.staffMember.findFirst({ where: { id } });
  if (!before) throw new PeopleError('not_found');
  try {
    const after = await data.staffMember.update({
      where: { id },
      data: {
        ...parsed,
        leftOn: parsed.status === 'active' ? null : (parsed.leftOn ?? before.leftOn ?? new Date()),
      },
    });
    await audit(
      data as never,
      {
        actorUserId: actor.userId,
        tenantId: actor.tenantId,
        action: 'staff.updated',
        entityType: 'staff_member',
        entityId: id,
        before,
        after,
      },
      actor,
    );
    return after;
  } catch (error) {
    if (isUnique(error)) throw new PeopleError('duplicate_number', 'employeeNumber');
    throw error;
  }
}

export async function setStaffSalary(
  data: TenantScopedClient,
  staffMemberId: string,
  input: z.input<typeof payChangeSchema>,
  actor: Actor,
) {
  const parsed = payChangeSchema.parse(input);
  const amountMinor = minorOrThrow(parsed.amount, actor.currency);
  const member = await data.staffMember.findFirst({ where: { id: staffMemberId } });
  if (!member) throw new PeopleError('not_found');
  const row = await data.staffSalary.upsert({
    where: {
      staffMemberId_effectiveFrom: { staffMemberId, effectiveFrom: parsed.effectiveFrom },
    },
    create: {
      tenantId: actor.tenantId,
      staffMemberId,
      amountMinor,
      currency: actor.currency,
      frequency: parsed.frequency,
      effectiveFrom: parsed.effectiveFrom,
      reason: parsed.reason ?? null,
      createdById: actor.userId,
    },
    update: {
      amountMinor,
      frequency: parsed.frequency,
      reason: parsed.reason ?? null,
      createdById: actor.userId,
    },
  });
  await audit(
    data as never,
    {
      actorUserId: actor.userId,
      tenantId: actor.tenantId,
      action: 'staff.salary_set',
      entityType: 'staff_member',
      entityId: staffMemberId,
      after: { ...row, amountMinor: row.amountMinor.toString() },
    },
    actor,
  );
  return row;
}

/** Raises every active staff member's salary, or one department's, from a date. */
export async function raiseStaffSalaries(
  data: TenantScopedClient,
  input: z.input<typeof raiseSchema> & { department?: string },
  actor: Actor,
): Promise<{ changed: number }> {
  const parsed = raiseSchema.parse(input);
  const department = input.department?.trim() || null;
  const raise = toRaise(parsed.kind, parsed.value, actor.currency);
  const dayBefore = new Date(parsed.effectiveFrom.getTime() - 86_400_000);
  const members = await data.staffMember.findMany({
    where: { status: 'active', ...(department ? { department } : {}) },
    include: { salaries: { where: { effectiveFrom: { lte: dayBefore } } } },
  });
  const changes = members.flatMap((m) => {
    const base = amountOn(m.salaries, dayBefore);
    return base ? [{ staffMemberId: m.id, base }] : [];
  });
  if (changes.length === 0) throw new PeopleError('nothing_to_raise');

  await data.$transaction(
    async (tx) => {
      for (const { staffMemberId, base } of changes) {
        const amountMinor = applyRaise(base.amountMinor, raise);
        await tx.staffSalary.upsert({
          where: {
            staffMemberId_effectiveFrom: { staffMemberId, effectiveFrom: parsed.effectiveFrom },
          },
          create: {
            tenantId: actor.tenantId,
            staffMemberId,
            amountMinor,
            currency: base.currency,
            frequency: base.frequency,
            effectiveFrom: parsed.effectiveFrom,
            reason: parsed.reason ?? null,
            createdById: actor.userId,
          },
          update: { amountMinor, reason: parsed.reason ?? null, createdById: actor.userId },
        });
      }
      await audit(
        tx as never,
        {
          actorUserId: actor.userId,
          tenantId: actor.tenantId,
          action: 'staff.salaries_raised',
          entityType: 'staff_member',
          metadata: {
            kind: parsed.kind,
            value: parsed.value,
            department,
            effectiveFrom: dayString(parsed.effectiveFrom),
            staff: changes.length,
          },
        },
        actor,
      );
    },
    { timeout: 60_000 },
  );
  return { changed: changes.length };
}
