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
import { changeSalary, saveStaff } from '../actions';

export const metadata: Metadata = { title: 'Staff member' };

const day = (d: Date | null) => (d ? dayString(d) : '');

export default async function StaffMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; id: string }>;
  searchParams: Promise<{ added?: string }>;
}) {
  const { slug, id } = await params;
  const school = await requireSchool(slug, { permission: 'staff.view' });
  const member = await school.data.staffMember.findFirst({
    where: { id },
    include: { salaries: { orderBy: { effectiveFrom: 'asc' } } },
  });
  if (!member) notFound();
  const today = todayIn(school.tenant.timezone);
  const current = amountOn(member.salaries, today);
  const upcoming = nextChange(member.salaries, today);
  const hidden = { slug: school.tenant.slug, id: member.id };
  const { added } = await searchParams;
  const canManage = school.can('staff.manage');

  return (
    <>
      <PageTitle
        title={member.fullName}
        description={
          <>
            {member.designation}
            {member.department && ` · ${member.department}`} · Employee no. {member.employeeNumber}{' '}
            ·{' '}
            <Link href={`/${school.tenant.slug}/staff`} className="text-primary hover:underline">
              All staff
            </Link>
          </>
        }
      />
      {added && (
        <Alert tone="success" className="mb-6">
          The staff member is added with their salary.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Section
            title="Salary history"
            description={
              current
                ? `Salary today: ${payLabel(current)}.${upcoming ? ` Changes to ${payLabel(upcoming)} on ${dayString(upcoming.effectiveFrom)}.` : ''}`
                : 'No salary applies today yet.'
            }
          >
            <PayHistory
              rows={member.salaries}
              currentId={current?.id ?? null}
              timeZone={school.tenant.timezone}
              today={today}
            />
          </Section>

          {canManage && (
            <Section title="Staff details">
              <ActionForm action={saveStaff} submit="Save details" hidden={hidden}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="fullName"
                    label="Full name"
                    defaultValue={member.fullName}
                    required
                  />
                  <TextField
                    name="employeeNumber"
                    label="Employee number"
                    defaultValue={member.employeeNumber}
                    required
                  />
                  <TextField
                    name="designation"
                    label="Job title"
                    defaultValue={member.designation}
                    required
                  />
                  <TextField
                    name="department"
                    label="Department"
                    defaultValue={member.department ?? ''}
                  />
                  <TextField
                    name="email"
                    label="Email"
                    type="email"
                    defaultValue={member.email ?? ''}
                  />
                  <TextField
                    name="phone"
                    label="Phone"
                    type="tel"
                    defaultValue={member.phone ?? ''}
                  />
                  <TextField
                    name="joinedOn"
                    label="Joining date"
                    type="date"
                    defaultValue={day(member.joinedOn)}
                    required
                  />
                  <SelectField
                    name="status"
                    label="Status"
                    defaultValue={member.status}
                    options={[
                      { value: 'active', label: 'Active' },
                      { value: 'left', label: 'Left the institute' },
                    ]}
                  />
                  <TextField
                    name="leftOn"
                    label="Date left"
                    type="date"
                    defaultValue={day(member.leftOn)}
                  />
                </div>
                <AreaField name="notes" label="Notes" rows={3} defaultValue={member.notes ?? ''} />
              </ActionForm>
            </Section>
          )}
        </div>

        {canManage && (
          <aside>
            <Section
              title="Change this salary"
              description="Choose the date the new salary starts. The old salary stays in the history."
            >
              <ActionForm
                action={changeSalary}
                submit="Save salary change"
                hidden={hidden}
                resetOnSuccess
              >
                <AmountFields
                  prefix=""
                  currency={school.tenant.currency}
                  amountLabel="New salary"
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
                  placeholder="Annual increment, promotion…"
                />
              </ActionForm>
            </Section>
          </aside>
        )}
      </div>
    </>
  );
}
