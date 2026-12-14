import { countryName } from '@trafiloop/shared';
import { currentAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { audit } from '@/server/messages';
import { exportSchools, parseSchoolListQuery } from '@/server/services/admin-queries';

export const dynamic = 'force-dynamic';

/** Quotes a CSV cell and stops spreadsheet apps from running it as a formula. */
function cell(value: unknown): string {
  let text = value instanceof Date ? value.toISOString() : String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request): Promise<Response> {
  const session = await currentAdmin();
  if (!session) return new Response('Sign in first.', { status: 401 });
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = parseSchoolListQuery(params);
  const rows = await exportSchools(db(), query);
  const header = [
    'Institute',
    'Address',
    'Type',
    'Administrator',
    'Email',
    'Phone',
    'City',
    'Country',
    'Students',
    'Application status',
    'Workspace status',
    'Subscription',
    'Trial ends',
    'Registered',
    'Reviewed',
  ];
  const lines = rows.map((r) => {
    const sub = r.tenant.subscriptions[0];
    return [
      r.schoolName,
      `/${r.requestedSlug}`,
      r.tenant.type,
      r.administratorName,
      r.administratorEmail,
      r.phone,
      r.city,
      countryName(r.country),
      r.studentCount,
      r.approvalStatus,
      r.tenant.status,
      sub?.status ?? '',
      sub?.trialEndAt ?? '',
      r.createdAt,
      r.reviewedAt ?? '',
    ]
      .map(cell)
      .join(',');
  });
  await audit(db(), {
    actorUserId: session.userId,
    action: 'schools.exported',
    entityType: 'school_registration',
    metadata: { rows: rows.length, view: query.view },
  });
  const csv = `\uFEFF${[header.map(cell).join(','), ...lines].join('\r\n')}\r\n`;
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="schools-${query.view}-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}
