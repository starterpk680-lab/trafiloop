import type { Metadata } from 'next';
import { ActionForm, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { appUrl } from '@/server/env';
import { Section } from '../people-ui';
import { saveOwnPassword, saveSchoolProfile } from './actions';

export const metadata: Metadata = { title: 'Settings' };

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, i, 1)),
  ),
}));

export default async function SettingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'settings.view' });
  const { tenant } = school;
  const profile = tenant.profile;
  const canEdit = school.can('settings.update');
  const zones = Intl.supportedValuesOf('timeZone').map((z) => ({ value: z, label: z }));
  const hidden = { slug: tenant.slug };

  return (
    <>
      <PageTitle title="Settings" description="Your institute’s details and your own account." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Section title="Institute details">
          <dl className="mb-6 grid gap-3 rounded-lg bg-muted/50 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Workspace address</dt>
              <dd className="font-medium break-all">
                {appUrl().replace(/^https?:\/\//, '')}/{tenant.slug}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Registered name</dt>
              <dd className="font-medium">{tenant.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Currency</dt>
              <dd className="font-medium">{tenant.currency}</dd>
            </div>
          </dl>
          <p className="mb-5 text-xs text-muted-foreground">
            The address, registered name and currency stay as approved, because staff links and
            every fee and salary depend on them. To change one, contact support.
          </p>
          {canEdit ? (
            <ActionForm action={saveSchoolProfile} submit="Save details" hidden={hidden}>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  name="displayName"
                  label="Name shown to staff"
                  defaultValue={tenant.displayName}
                  required
                />
                <TextField
                  name="phone"
                  label="Phone"
                  type="tel"
                  defaultValue={profile?.phone ?? ''}
                  required
                />
                <TextField
                  name="email"
                  label="Office email"
                  type="email"
                  defaultValue={profile?.email ?? ''}
                  required
                />
                <TextField
                  name="website"
                  label="Website"
                  type="url"
                  defaultValue={profile?.website ?? ''}
                />
                <TextField
                  name="addressLine"
                  label="Street address"
                  defaultValue={profile?.addressLine ?? ''}
                  required
                />
                <TextField name="city" label="City" defaultValue={profile?.city ?? ''} required />
                <TextField
                  name="stateProvince"
                  label="State or province"
                  defaultValue={profile?.stateProvince ?? ''}
                  required
                />
                <TextField
                  name="postalCode"
                  label="Postal code"
                  defaultValue={profile?.postalCode ?? ''}
                />
                <SelectField
                  name="timezone"
                  label="Time zone"
                  options={zones}
                  defaultValue={tenant.timezone}
                />
                <SelectField
                  name="academicYearStart"
                  label="Academic year starts in"
                  options={MONTHS}
                  defaultValue={String(tenant.settings?.academicYearStart ?? 4)}
                />
              </div>
            </ActionForm>
          ) : (
            <p className="text-sm text-muted-foreground">
              Only the owner and administrators can change these details.
            </p>
          )}
        </Section>

        <aside>
          <Section title="Your password" description={`Signed in as ${school.session.user.email}.`}>
            <ActionForm
              action={saveOwnPassword}
              submit="Change password"
              hidden={hidden}
              resetOnSuccess
            >
              <TextField
                name="current"
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
              />
              <TextField
                name="next"
                label="New password"
                type="password"
                autoComplete="new-password"
                hint="At least 10 characters, with letters and at least one digit."
                required
              />
              <TextField
                name="confirm"
                label="Repeat new password"
                type="password"
                autoComplete="new-password"
                required
              />
            </ActionForm>
          </Section>
        </aside>
      </div>
    </>
  );
}
