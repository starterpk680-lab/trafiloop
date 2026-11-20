import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const reports = db.getFraudReports();
  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  try {
    const { reportId, action } = await req.json();
    const result = db.resolveFraudReport(reportId, userId, action);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to resolve report' }, { status: 500 });
  }
}
