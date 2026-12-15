import { countryName, LANGUAGES } from '@trafiloop/shared';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import { daysLeft, formatDate, formatDateTime } from '@/server/format';
import { auditTrail, schoolDetail } from '@/server/services/admin-queries';
import { getSetting } from '@/server/settings';
import { ApprovalBadge, SubscriptionBadge } from '../../ui';
import { DecisionPanel, NoteForm } from './decision-panel';

export const metadata = { title: 'Application' };

const typeLabel = {
  school: 'School',
  academy: 'Academy',
  center: 'Learning center',
  coaching: 'Coaching institute',
} as const;

export default async function SchoolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const r = await schoolDetail(db(), id.slice(0, 36));
  if (!r) notFound();
  const { tenant } = r;
  const sub = tenant.subscriptions[0];
  const history = await auditTrail(db(), { entityId: r.id, tenantId: tenant.id, pageSize: 30 });
  const trialDays = sub?.plan.trialDurationDays ?? (await getSetting(db(), 'trial.duration_days'));
  const workspace = `${appUrl()}/${tenant.slug}`;

  return (
    <>
      <Link href="/admin/schools" className="text-sm text-muted-foreground hover:text-foreground">
        ← All schools
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{r.schoolName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {typeLabel[tenant.type]} in {r.city}, {countryName(r.country)} · applied{' '}
            {formatDateTime(r.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <ApprovalBadge status={r.approvalStatus} />
          {sub && <SubscriptionBadge status={sub.status} />}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {r.approvalStatus === 'rejected' && r.rejectionReason && (
            <Panel title="Rejection reason">
              <p className="text-sm">{r.rejectionReason}</p>
            </Panel>
          )}
          {r.approvalStatus === 'info_requested' && r.infoRequestMessage && (
            <Panel title="Information requested from the applicant">
              <p className="text-sm">{r.infoRequestMessage}</p>
            </Panel>
          )}

          <Panel title="Institute">
            <Details
              rows={[
                ['Registered name', r.schoolName],
                ['Shown as', tenant.displayName],
                ['Type', typeLabel[tenant.type]],
                ['Registration number', tenant.profile?.registrationNumber ?? '-'],
                [
                  'Address',
                  [
                    tenant.profile?.addressLine,
                    r.city,
                    tenant.profile?.stateProvince,
                    tenant.profile?.postalCode,
                    countryName(r.country),
                  ]
                    .filter(Boolean)
                    .join(', '),
                ],
                ['Phone', tenant.profile?.phone ?? '-'],
                ['Email', tenant.profile?.email ?? '-'],
                ['Website', tenant.profile?.website ?? '-'],
                ['Students', r.studentCount.toLocaleString('en')],
                ['Campuses', String(tenant.profile?.campusCount ?? 1)],
              ]}
            />
          </Panel>

          <Panel title="Administrator">
            <Details
              rows={[
                ['Name', r.administratorName],
                ['Designation', r.designation],
                [
                  'Email',
                  `${r.administratorEmail}${r.adminUser.emailVerifiedAt ? ' (confirmed)' : ' (not confirmed)'}`,
                ],
                ['Mobile', r.phone],
                [
                  'Last sign-in',
                  r.adminUser.lastLoginAt ? formatDateTime(r.adminUser.lastLoginAt) : 'Never',
                ],
              ]}
            />
          </Panel>

          <Panel title="Workspace">
            <Details
              rows={[
                ['Address', workspace],
                ['Workspace status', tenant.status.replace('_', ' ')],
                [
                  'Language',
                  LANGUAGES[tenant.language as keyof typeof LANGUAGES] ?? tenant.language,
                ],
                ['Currency', tenant.currency],
                ['Time zone', tenant.timezone],
                ['Terms accepted', `${r.termsVersion}, ${formatDateTime(r.termsAcceptedAt)}`],
                ['Submitted from', r.submittedIp ?? '-'],
              ]}
            />
          </Panel>

          {sub && sub.status !== 'pending_activation' && (
            <Panel title="Trial and subscription">
              <Details
                rows={[
                  ['Plan', sub.plan.name],
                  ['Status', sub.status],
                  [
                    'Trial',
                    sub.trialStartAt
                      ? `${formatDate(sub.trialStartAt, tenant.timezone)} to ${formatDate(sub.trialEndAt!, tenant.timezone)} (${sub.trialDays} days)`
                      : '-',
                  ],
                  [
                    'Days left',
                    sub.status === 'trialing' && sub.trialEndAt
                      ? String(daysLeft(sub.trialEndAt))
                      : '-',
                  ],
                  [
                    'Grace ends',
                    sub.graceEndAt ? formatDate(sub.graceEndAt, tenant.timezone) : '-',
                  ],
                  [
                    'Paid until',
                    sub.currentPeriodEnd ? formatDate(sub.currentPeriodEnd, tenant.timezone) : '-',
                  ],
                ]}
              />
              {tenant.invoices.length > 0 && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {tenant.invoices.length} invoice{tenant.invoices.length === 1 ? '' : 's'}, latest{' '}
                  {tenant.invoices[0]!.number} ({tenant.invoices[0]!.status}).
                </p>
              )}
            </Panel>
          )}

          <Panel title="History">
            <ol className="space-y-3 text-sm">
              {history.rows.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary/60" aria-hidden />
                  <div>
                    <p>
                      <span className="font-medium">{h.action.replace(/[._]/g, ' ')}</span>
                      {h.actor && <span className="text-muted-foreground"> by {h.actor.name}</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(h.createdAt)}
                      {h.ipAddress ? ` · ${h.ipAddress}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Decision">
            <DecisionPanel
              registrationId={r.id}
              tenantId={tenant.id}
              version={r.version}
              status={r.approvalStatus}
              tenantStatus={tenant.status}
              schoolName={r.schoolName}
              trialDays={trialDays}
            />
            {r.reviewedBy && r.reviewedAt && (
              <p className="mt-4 text-xs text-muted-foreground">
                Decided by {r.reviewedBy.name} on {formatDateTime(r.reviewedAt)}
              </p>
            )}
            {r.approvalStatus === 'pending_verification' && (
              <p className="text-sm text-muted-foreground">
                The applicant has not confirmed their email yet, so there is nothing to decide.
              </p>
            )}
          </Panel>
          <Panel title="Internal notes">
            <NoteForm registrationId={r.id} />
            <ul className="mt-4 space-y-3">
              {r.notes.map((n) => (
                <li key={n.id} className="rounded-xl bg-slate-soft p-3 text-sm">
                  <p className="whitespace-pre-wrap">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {n.author.name}, {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Details({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="break-words font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
