import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, AreaField, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { dayString, todayIn } from '@/server/services/people';
import { AmountFields } from '../../people-ui';
import { addStudent } from '../actions';

export const metadata: Metadata = { title: 'Add a student' };

export default async function NewStudentPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'students.manage' });
  const groups = await school.data.classGroup.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
  const base = `/${school.tenant.slug}/students`;
  return (
    <>
      <PageTitle
        title="Add a student"
        description={
          <>
            The fee you set here is this student’s own fee, starting on the admission date. You can
            change it at any time, and every change is kept.{' '}
            <Link href={base} className="text-primary hover:underline">
              Back to students
            </Link>
          </>
        }
      />
      <div className="max-w-3xl rounded-xl border bg-card p-6">
        <ActionForm action={addStudent} submit="Add student" hidden={{ slug: school.tenant.slug }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="fullName" label="Full name" required autoComplete="off" />
            <TextField
              name="admissionNumber"
              label="Admission number"
              required
              autoComplete="off"
            />
            <SelectField
              name="classGroupId"
              label="Class"
              hint={groups.length === 0 ? 'Add classes on the Raise fees page.' : undefined}
              options={[
                { value: '', label: 'No class' },
                ...groups.map((g) => ({ value: g.id, label: g.name })),
              ]}
            />
            <TextField
              name="admittedOn"
              label="Admission date"
              type="date"
              required
              defaultValue={dayString(todayIn(school.tenant.timezone))}
            />
            <TextField name="dateOfBirth" label="Date of birth (optional)" type="date" />
          </div>
          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-1 text-sm font-medium">Fee</legend>
            <AmountFields prefix="fee." currency={school.tenant.currency} amountLabel="Fee" />
          </fieldset>
          <fieldset className="grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
            <legend className="px-1 text-sm font-medium">Parent or guardian (optional)</legend>
            <TextField name="guardianName" label="Name" />
            <TextField name="guardianPhone" label="Phone" type="tel" />
            <TextField name="guardianEmail" label="Email" type="email" />
          </fieldset>
          <AreaField name="notes" label="Notes (optional)" rows={3} />
        </ActionForm>
      </div>
    </>
  );
}
