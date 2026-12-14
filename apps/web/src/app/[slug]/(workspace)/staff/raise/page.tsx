import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { dayString, todayIn } from '@/server/services/people';
import { departments } from '@/server/services/people-queries';
import { Section } from '../../people-ui';
import { raiseSalaries } from '../actions';

export const metadata: Metadata = { title: 'Raise salaries' };

export default async function RaiseSalariesPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'staff.manage' });
  const known = await departments(school.data);
  const slug = school.tenant.slug;
  return (
    <>
      <PageTitle
        title="Raise salaries"
        description={
          <>
            Raise the salary of every active staff member, or of one department, from a date. Each
            new salary is worked out from that person’s own salary.{' '}
            <Link href={`/${slug}/staff`} className="text-primary hover:underline">
              Back to staff
            </Link>
          </>
        }
      />
      <div className="max-w-2xl">
        <Section
          title="New salaries from a date"
          description="To raise one person by a different amount, open their page and change their salary there."
        >
          <ActionForm action={raiseSalaries} submit="Save new salaries" hidden={{ slug }}>
            <SelectField
              name="department"
              label="Who"
              options={[
                { value: '', label: 'All active staff' },
                ...known.map((d) => ({ value: d, label: d })),
              ]}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                name="kind"
                label="Raise by"
                options={[
                  { value: 'percent', label: 'A percentage' },
                  { value: 'fixed', label: `A fixed amount (${school.tenant.currency})` },
                ]}
              />
              <TextField
                name="value"
                label="How much"
                inputMode="decimal"
                required
                hint="10 means 10% or 10 in your currency."
              />
            </div>
            <TextField
              name="effectiveFrom"
              label="Starts on"
              type="date"
              defaultValue={dayString(todayIn(school.tenant.timezone))}
              required
            />
            <TextField name="reason" label="Reason" placeholder="Annual increment 2027" />
          </ActionForm>
        </Section>
      </div>
    </>
  );
}
