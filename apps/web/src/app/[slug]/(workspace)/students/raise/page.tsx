import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { dayString, todayIn } from '@/server/services/people';
import { Section } from '../../people-ui';
import { addClass, raiseFees } from '../actions';

export const metadata: Metadata = { title: 'Raise fees' };

export default async function RaiseFeesPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'fees.manage' });
  const groups = await school.data.classGroup.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { students: { where: { status: 'active' } } } } },
  });
  const slug = school.tenant.slug;
  return (
    <>
      <PageTitle
        title="Raise fees"
        description={
          <>
            Raise the fee of every active student, or of one class, from a date. Each student’s new
            fee is worked out from their own current fee, so different fees stay different.{' '}
            <Link href={`/${slug}/students`} className="text-primary hover:underline">
              Back to students
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Section
          title="New fees from a date"
          description="Saving the same raise twice for the same date does not raise twice: it is worked out from the fee in force the day before."
        >
          <ActionForm action={raiseFees} submit="Save new fees" hidden={{ slug }}>
            <SelectField
              name="classGroupId"
              label="Who"
              options={[
                { value: '', label: 'All active students' },
                ...groups.map((g) => ({
                  value: g.id,
                  label: `${g.name} (${g._count.students} active)`,
                })),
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
                hint="10 means 10% or 10 in your currency. Use a minus sign to lower."
              />
            </div>
            <TextField
              name="effectiveFrom"
              label="Starts on"
              type="date"
              defaultValue={dayString(todayIn(school.tenant.timezone))}
              required
            />
            <TextField name="reason" label="Reason" placeholder="Annual increase 2027" />
          </ActionForm>
        </Section>

        {school.can('students.manage') && (
          <Section
            title="Classes"
            description="Classes, sections, batches or courses, named the way your institute names them."
          >
            {groups.length > 0 && (
              <ul className="mb-5 divide-y rounded-lg border text-sm">
                {groups.map((g) => (
                  <li key={g.id} className="flex justify-between px-3 py-2">
                    <Link
                      href={`/${slug}/students?group=${g.id}`}
                      className="font-medium hover:underline"
                    >
                      {g.name}
                    </Link>
                    <span className="text-muted-foreground">{g._count.students} active</span>
                  </li>
                ))}
              </ul>
            )}
            <ActionForm action={addClass} submit="Add class" hidden={{ slug }} resetOnSuccess>
              <TextField name="name" label="Class name" placeholder="Grade 5 – Blue" required />
            </ActionForm>
          </Section>
        )}
      </div>
    </>
  );
}
