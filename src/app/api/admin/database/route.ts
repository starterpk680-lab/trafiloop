import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { isMySQLEnabled, testMySQLConnection, syncAllStateToMySQL } from '@/lib/mysql';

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

    // Default: Return database health, storage info, and MySQL status
    const info = db.getDatabaseStorageInfo();
    const mysqlStatus = await testMySQLConnection();

    return NextResponse.json({
      success: true,
      info,
      mysql: {
        enabled: isMySQLEnabled(),
        connected: mysqlStatus.connected,
        error: mysqlStatus.error,
        databaseName: process.env.MYSQL_DATABASE || null,
        user: process.env.MYSQL_USER || null,
      },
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

    // Action: Sync all records into Hostinger MySQL
    if (action === 'sync-mysql') {
      if (!isMySQLEnabled()) {
        return NextResponse.json(
          {
            error:
              'Hostinger MySQL credentials (MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD) are not set in Environment Variables.',
          },
          { status: 400 }
        );
      }

      const syncRes = await syncAllStateToMySQL(
        db.getAllProfiles(),
        db.getAllWallets(),
        db.getAllCampaigns()
      );

      if (!syncRes.success) {
        return NextResponse.json({ error: syncRes.error || 'Failed to sync to MySQL' }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        message: `Successfully synchronized ${syncRes.usersSynced} users, ${syncRes.walletsSynced} wallets, and ${syncRes.campaignsSynced} campaigns to Hostinger MySQL (${process.env.MYSQL_DATABASE})! Check phpMyAdmin now.`,
        data: syncRes,
      });
    }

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
