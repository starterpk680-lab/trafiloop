import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const userId = await getSessionUserId();
    const admin = userId ? db.getProfileById(userId) : null;
    if (!admin || admin.role !== 'admin') {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');

    // Action: Download JSON backup directly
    if (action === 'download') {
      const backup = db.exportDatabaseBackup();
      const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `trafiloop-database-backup-${dateStr}.json`;

      return new NextResponse(JSON.stringify(backup, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    // Default: Return database health and storage info
    const info = db.getDatabaseStorageInfo();
    return NextResponse.json({
      success: true,
      info,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getSessionUserId();
    const admin = userId ? db.getProfileById(userId) : null;
    if (!admin || admin.role !== 'admin') {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const body = await req.json();
    const { action, backupData } = body;

    if (action === 'restore') {
      if (!backupData) {
        return NextResponse.json({ error: 'Missing backupData for restoration' }, { status: 400 });
      }

      const res = db.importDatabaseBackup(admin.id, backupData);
      if (!res.success) {
        return NextResponse.json({ error: res.error || 'Restore failed' }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        message: `Database successfully restored. ${res.restoredUsers} user profiles active.`,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
