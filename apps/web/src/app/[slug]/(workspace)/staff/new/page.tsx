import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, AreaField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { dayString, todayIn } from '@/server/services/people';
import { departments } from '@/server/services/people-queries';
import { AmountFields } from '../../people-ui';
import { addStaff } from '../actions';

export const metadata: Metadata = { title: 'Add a staff member' };

export default async function NewStaffPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'staff.manage' });
  const known = await departments(school.data);
  return (
    <>
      <PageTitle
        title="Add a staff member"
        description={
          <>
            The salary you set here is this person’s own salary, starting on the joining date.
            Raises are added later and kept as history.{' '}
            <Link href={`/${school.tenant.slug}/staff`} className="text-primary hover:underline">
              Back to staff
            </Link>
          </>
        }
      />
      <div className="max-w-3xl rounded-xl border bg-card p-6">
        <ActionForm
          action={addStaff}
          submit="Add staff member"
          hidden={{ slug: school.tenant.slug }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="fullName" label="Full name" required autoComplete="off" />
            <TextField name="employeeNumber" label="Employee number" required autoComplete="off" />
            <TextField
              name="designation"
              label="Job title"
              placeholder="Mathematics teacher"
              required
            />
            <TextField
              name="department"
              label="Department (optional)"
              list="departments"
              placeholder="Science"
            />
            <TextField name="email" label="Email (optional)" type="email" />
            <TextField name="phone" label="Phone (optional)" type="tel" />
            <TextField
              name="joinedOn"
              label="Joining date"
              type="date"
              required
              defaultValue={dayString(todayIn(school.tenant.timezone))}
            />
          </div>
          <datalist id="departments">
            {known.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-1 text-sm font-medium">Salary</legend>
            <AmountFields prefix="salary." currency={school.tenant.currency} amountLabel="Salary" />
          </fieldset>
          <AreaField name="notes" label="Notes (optional)" rows={3} />
        </ActionForm>
      </div>
    </>
  );
}
