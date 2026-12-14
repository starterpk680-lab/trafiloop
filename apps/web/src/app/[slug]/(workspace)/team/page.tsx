import type { Metadata } from 'next';
import { OWNER_ROLE_KEY, PERMISSIONS, type PermissionKey } from '@trafiloop/shared';
import { ActionForm, SelectField, TextField } from '@/components/action-form';
import { PageTitle } from '@/components/page-ui';
import { requireSchool } from '@/server/auth/school';
import { db } from '@/server/db';
import { formatDateTime } from '@/server/format';
import { assignableRoles, teamMembers } from '@/server/services/team';
import { Section } from '../people-ui';
import { changeRole, invite, resend, toggleAccess } from './actions';

export const metadata: Metadata = { title: 'Team and access' };

const STATUS = { active: 'Active', invited: 'Invitation sent', disabled: 'Access off' } as const;

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const school = await requireSchool((await params).slug, { permission: 'members.view' });
  const { tenant } = school;
  const canManage = school.can('members.manage');
  const [members, roles, roleDetails] = await Promise.all([
    teamMembers(db(), tenant.id),
    assignableRoles(db(), tenant.id),
    db().role.findMany({
      where: { tenantId: tenant.id },
      orderBy: { name: 'asc' },
      include: { permissions: { include: { permission: true } } },
    }),
  ]);
  const roleOptions = roles.map((r) => ({ value: r.id, label: r.name }));
  const slug = tenant.slug;

  return (
    <>
      <PageTitle
        title="Team and access"
        description="Everyone who can sign in to your workspace, and what each role allows."
      />
      <div className="grid gap-6">
        {canManage && (
          <Section
            title="Invite someone"
            description={`They get an email to choose a password, then sign in at /${slug}/login. Only you and other managers can see who is invited.`}
          >
            <ActionForm
              action={invite}
              submit="Send invitation"
              resetOnSuccess
              hidden={{ slug }}
              className="grid gap-4 sm:grid-cols-3 sm:items-end"
            >
              <TextField name="name" label="Name" required maxLength={120} />
              <TextField name="email" label="Email" type="email" required maxLength={254} />
              <SelectField name="roleId" label="Role" options={roleOptions} required />
            </ActionForm>
          </Section>
        )}

        <Section title={`Team (${members.length})`}>
          <ul className="divide-y">
            {members.map((m) => {
              const isOwner = m.role.key === OWNER_ROLE_KEY;
              const isSelf = m.userId === school.session.userId;
              const editable = canManage && !isOwner && !isSelf;
              return (
                <li key={m.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="text-sm">
                    <p className="font-medium">
                      {m.user.name}
                      {isSelf && <span className="ml-2 text-muted-foreground">(you)</span>}
                    </p>
                    <p className="text-muted-foreground">
                      {m.user.email} · {m.role.name} · {STATUS[m.status]}
                    </p>
                    {m.user.lastLoginAt && (
                      <p className="text-xs text-muted-foreground">
                        Last signed in {formatDateTime(m.user.lastLoginAt, tenant.timezone)}
                      </p>
                    )}
                  </div>
                  {editable && (
                    <div className="flex flex-wrap items-end gap-3">
                      <ActionForm
                        action={changeRole}
                        submit="Change role"
                        submitVariant="outline"
                        hidden={{ slug, id: m.id }}
                        className="flex items-end gap-2"
                      >
                        <SelectField
                          name="roleId"
                          label="Role"
                          options={roleOptions}
                          defaultValue={m.roleId}
                        />
                      </ActionForm>
                      {m.status === 'invited' && (
                        <ActionForm
                          action={resend}
                          submit="Send link again"
                          submitVariant="outline"
                          hidden={{ slug, id: m.id }}
                          className="flex items-end"
                        >
                          {null}
                        </ActionForm>
                      )}
                      <ActionForm
                        action={toggleAccess}
                        submit={m.status === 'disabled' ? 'Turn access on' : 'Turn access off'}
                        submitVariant={m.status === 'disabled' ? 'outline' : 'destructive'}
                        hidden={{ slug, id: m.id, enable: String(m.status === 'disabled') }}
                        className="flex items-end"
                      >
                        {null}
                      </ActionForm>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title="What each role can do">
          <div className="grid gap-4 md:grid-cols-2">
            {roleDetails.map((role) => (
              <div key={role.id} className="rounded-lg border p-4">
                <h3 className="font-medium">{role.name}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {role.permissions.map(({ permission }) => (
                    <li key={permission.id}>
                      {PERMISSIONS[permission.key as PermissionKey] ?? permission.key}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
