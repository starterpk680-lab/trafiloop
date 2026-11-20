import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    // Return standard 404 to ensure complete stealth isolation
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  const integrations = db.getSiteIntegrations();
  return NextResponse.json({ integrations });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = db.updateSiteIntegrations(userId, body);
    return NextResponse.json({ success: true, integrations: updated });
  } catch (err) {
    console.error('Update integrations error:', err);
    return NextResponse.json({ error: 'Failed to update integrations' }, { status: 500 });
  }
}
