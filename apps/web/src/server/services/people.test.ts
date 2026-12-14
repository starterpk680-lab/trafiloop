import { scopeToTenant } from '@trafiloop/db';
import { afterAll, describe, expect, it } from 'vitest';
import { removeSchools, testDb, testDbUrl, verifiedSchool } from '../test-helpers';
import {
  amountOn,
  createClassGroup,
  createStaffMember,
  createStudent,
  nextChange,
  parseDay,
  PeopleError,
  raiseStaffSalaries,
  raiseStudentFees,
  setStaffSalary,
  setStudentFee,
} from './people';

describe('fee dates', () => {
  it('reads only real calendar dates', () => {
    expect(parseDay('2027-04-01')?.toISOString()).toBe('2027-04-01T00:00:00.000Z');
    expect(parseDay('2027-02-30')).toBeNull();
    expect(parseDay('01/04/2027')).toBeNull();
  });

  it('picks the amount in force on a day and the next change', () => {
    const rows = [
      { id: 'a', effectiveFrom: parseDay('2026-04-01')! },
      { id: 'b', effectiveFrom: parseDay('2027-04-01')! },
      { id: 'c', effectiveFrom: parseDay('2028-04-01')! },
    ];
    expect(amountOn(rows, parseDay('2026-03-31')!)).toBeNull();
    expect(amountOn(rows, parseDay('2027-04-01')!)?.id).toBe('b');
    expect(nextChange(rows, parseDay('2027-04-01')!)?.id).toBe('c');
  });
});

describe.skipIf(!testDbUrl)('student fees and staff salaries', async () => {
  const db = await testDb();
  const made: string[] = [];
  const school = async () => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    return {
      data: scopeToTenant(db, s.tenantId),
      actor: { userId: s.adminUserId, tenantId: s.tenantId, currency: 'USD' },
    };
  };
  afterAll(async () => {
    await removeSchools(db, made);
    await db.$disconnect();
  });

  it('gives each student in a class their own fee, and raises each from their own amount', async () => {
    const { data, actor } = await school();
    const grade5 = await createClassGroup(data, 'Grade 5', actor);
    const fees = ['100', '120.50', '80'];
    const students = [];
    for (const [i, amount] of fees.entries()) {
      students.push(
        await createStudent(
          data,
          {
            admissionNumber: `G5-${i}`,
            fullName: `Student ${i}`,
            classGroupId: grade5.id,
            admittedOn: '2026-04-01',
            fee: { amount, frequency: 'monthly' },
          },
          actor,
        ),
      );
    }

    // A raise of 10% from next April, saved twice by mistake, applies once.
    const raise = {
      kind: 'percent' as const,
      value: '10',
      effectiveFrom: '2027-04-01',
      classGroupId: grade5.id,
      reason: 'Annual',
    };
    expect((await raiseStudentFees(data, raise, actor)).changed).toBe(3);
    expect((await raiseStudentFees(data, raise, actor)).changed).toBe(3);

    const history = await data.studentFee.findMany({
      where: { studentId: students[1]!.id },
      orderBy: { effectiveFrom: 'asc' },
    });
    expect(history.map((h) => h.amountMinor)).toEqual([12050n, 13255n]);
    const before = amountOn(history, parseDay('2027-03-31')!);
    const after = amountOn(history, parseDay('2027-04-01')!);
    expect(before?.amountMinor).toBe(12050n);
    expect(after?.amountMinor).toBe(13255n);

    const all = await data.studentFee.findMany({
      where: { effectiveFrom: parseDay('2027-04-01')! },
    });
    expect(all.map((f) => f.amountMinor).sort()).toEqual([11000n, 13255n, 8800n].sort());
  });

  it('keeps every change to one student’s fee, correcting a same-day change in place', async () => {
    const { data, actor } = await school();
    const s = await createStudent(
      data,
      {
        admissionNumber: 'X-1',
        fullName: 'Scholarship Student',
        admittedOn: '2026-04-01',
        fee: { amount: '200', frequency: 'monthly' },
      },
      actor,
    );
    await setStudentFee(
      data,
      s.id,
      { amount: '150', frequency: 'monthly', effectiveFrom: '2026-09-01', reason: 'Scholarship' },
      actor,
    );
    await setStudentFee(
      data,
      s.id,
      {
        amount: '140',
        frequency: 'monthly',
        effectiveFrom: '2026-09-01',
        reason: 'Scholarship, corrected',
      },
      actor,
    );
    const rows = await data.studentFee.findMany({
      where: { studentId: s.id },
      orderBy: { effectiveFrom: 'asc' },
    });
    expect(rows.map((r) => [r.amountMinor, r.reason])).toEqual([
      [20000n, 'Fee at admission'],
      [14000n, 'Scholarship, corrected'],
    ]);
    await expect(
      setStudentFee(data, s.id, { amount: 'abc', effectiveFrom: '2026-10-01' }, actor),
    ).rejects.toMatchObject({ problem: 'bad_amount' });
    await expect(
      createStudent(
        data,
        {
          admissionNumber: 'X-1',
          fullName: 'Same Number',
          admittedOn: '2026-04-01',
          fee: { amount: '1' },
        },
        actor,
      ),
    ).rejects.toBeInstanceOf(PeopleError);
  });

  it('keeps salary history per person and raises a department by a fixed amount', async () => {
    const { data, actor } = await school();
    const teacher = await createStaffMember(
      data,
      {
        employeeNumber: 'E-1',
        fullName: 'Science Teacher',
        designation: 'Teacher',
        department: 'Science',
        joinedOn: '2025-08-01',
        salary: { amount: '900', frequency: 'monthly' },
      },
      actor,
    );
    const clerk = await createStaffMember(
      data,
      {
        employeeNumber: 'E-2',
        fullName: 'Office Clerk',
        designation: 'Clerk',
        department: 'Office',
        joinedOn: '2025-08-01',
        salary: { amount: '500', frequency: 'monthly' },
      },
      actor,
    );
    await setStaffSalary(
      data,
      teacher.id,
      { amount: '1000', frequency: 'monthly', effectiveFrom: '2026-08-01', reason: 'Promotion' },
      actor,
    );
    expect(
      (
        await raiseStaffSalaries(
          data,
          { kind: 'fixed', value: '50', effectiveFrom: '2027-01-01', department: 'Science' },
          actor,
        )
      ).changed,
    ).toBe(1);

    const teacherRows = await data.staffSalary.findMany({
      where: { staffMemberId: teacher.id },
      orderBy: { effectiveFrom: 'asc' },
    });
    expect(teacherRows.map((r) => r.amountMinor)).toEqual([90000n, 100000n, 105000n]);
    const clerkRows = await data.staffSalary.findMany({ where: { staffMemberId: clerk.id } });
    expect(clerkRows.map((r) => r.amountMinor)).toEqual([50000n]);
  });

  it('refuses a raise when nobody has an amount before the date', async () => {
    const { data, actor } = await school();
    await expect(
      raiseStudentFees(data, { kind: 'percent', value: '5', effectiveFrom: '2027-01-01' }, actor),
    ).rejects.toMatchObject({ problem: 'nothing_to_raise' });
  });
});
