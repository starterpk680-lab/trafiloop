import { fromMinor } from '@trafiloop/shared';
import { Alert } from '@trafiloop/ui/components/alert';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionForm, AreaField, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { amountOn, dayString, nextChange, todayIn } from '@/server/services/people';
import { AmountFields, payLabel, PayHistory, Section } from '../../people-ui';
import { changeFee, saveStudent } from '../actions';

export const metadata: Metadata = { title: 'Student' };

const day = (d: Date | null) => (d ? dayString(d) : '');

export default async function StudentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{ added?: string }>;
}) {
  const { slug, id } = await params;
  const school = await requireSchool(slug, { permission: 'students.view' });
  const student = await school.data.student.findFirst({
    where: { id },
    include: { classGroup: true, fees: { orderBy: { effectiveFrom: 'asc' } } },
  });
  if (!student) notFound();
  const groups = await school.data.classGroup.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
  const today = todayIn(school.tenant.timezone);
  const current = amountOn(student.fees, today);
  const upcoming = nextChange(student.fees, today);
  const base = `/${school.tenant.slug}/students`;
  const hidden = { slug: school.tenant.slug, id: student.id };
  const { added } = await searchParams;

  return (
    <>
      <PageTitle
        title={student.fullName}
        description={
          <>
            Admission no. {student.admissionNumber}
            {student.classGroup && ` · ${student.classGroup.name}`} ·{' '}
            <Link href={base} className="text-primary hover:underline">
              All students
            </Link>
          </>
        }
      />
      {added && (
        <Alert tone="success" className="mb-6">
          The student is added with their fee.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Section
            title="Fee history"
            description={
              current
                ? `Fee today: ${payLabel(current)}.${upcoming ? ` Changes to ${payLabel(upcoming)} on ${dayString(upcoming.effectiveFrom)}.` : ''}`
                : 'No fee applies today yet.'
            }
          >
            <PayHistory
              rows={student.fees}
              currentId={current?.id ?? null}
              timeZone={school.tenant.timezone}
              today={today}
            />
          </Section>

          {school.can('students.manage') && (
            <Section title="Student details">
              <ActionForm action={saveStudent} submit="Save details" hidden={hidden}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="fullName"
                    label="Full name"
                    defaultValue={student.fullName}
                    required
                  />
                  <TextField
                    name="admissionNumber"
                    label="Admission number"
                    defaultValue={student.admissionNumber}
                    required
                  />
                  <SelectField
                    name="classGroupId"
                    label="Class"
                    defaultValue={student.classGroupId ?? ''}
                    options={[
                      { value: '', label: 'No class' },
                      ...groups.map((g) => ({ value: g.id, label: g.name })),
                    ]}
                  />
                  <SelectField
                    name="status"
                    label="Status"
                    defaultValue={student.status}
                    options={[
                      { value: 'active', label: 'Active' },
                      { value: 'withdrawn', label: 'Withdrawn' },
                      { value: 'graduated', label: 'Graduated' },
                    ]}
                  />
                  <TextField
                    name="admittedOn"
                    label="Admission date"
                    type="date"
                    defaultValue={day(student.admittedOn)}
                    required
                  />
                  <TextField
                    name="leftOn"
                    label="Date left (if not active)"
                    type="date"
                    defaultValue={day(student.leftOn)}
                  />
                  <TextField
                    name="dateOfBirth"
                    label="Date of birth"
                    type="date"
                    defaultValue={day(student.dateOfBirth)}
                  />
                  <TextField
                    name="guardianName"
                    label="Guardian name"
                    defaultValue={student.guardianName ?? ''}
                  />
                  <TextField
                    name="guardianPhone"
                    label="Guardian phone"
                    type="tel"
                    defaultValue={student.guardianPhone ?? ''}
                  />
                  <TextField
                    name="guardianEmail"
                    label="Guardian email"
                    type="email"
                    defaultValue={student.guardianEmail ?? ''}
                  />
                </div>
                <AreaField name="notes" label="Notes" rows={3} defaultValue={student.notes ?? ''} />
              </ActionForm>
            </Section>
          )}
        </div>

        {school.can('fees.manage') && (
          <aside>
            <Section
              title="Change this student’s fee"
              description="Choose the date the new fee starts. The old fee stays in the history. A second change on the same date corrects it."
            >
              <ActionForm
                action={changeFee}
                submit="Save fee change"
                hidden={hidden}
                resetOnSuccess
              >
                <AmountFields
                  prefix=""
                  currency={school.tenant.currency}
                  amountLabel="New fee"
                  defaultAmount={
                    current ? fromMinor(current.amountMinor, current.currency) : undefined
                  }
                  defaultFrequency={current?.frequency}
                />
                <TextField
                  name="effectiveFrom"
                  label="Starts on"
                  type="date"
                  defaultValue={dayString(today)}
                  required
                />
                <TextField
                  name="reason"
                  label="Reason (optional)"
                  placeholder="Annual increase, scholarship…"
                />
              </ActionForm>
            </Section>
          </aside>
        )}
      </div>
    </>
  );
}
