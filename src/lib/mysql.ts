import mysql, { Pool } from 'mysql2/promise';
import { Profile, Wallet, Campaign, VerifiedAsset, BlockedDomainEntry } from './types';

let pool: Pool | null = null;

export function isMySQLEnabled(): boolean {
  const db = process.env.MYSQL_DATABASE;
  const user = process.env.MYSQL_USER;
  const pass = process.env.MYSQL_PASSWORD;
  return Boolean(db && user && pass);
}

export function getMySQLPool(): Pool | null {
  if (!isMySQLEnabled()) return null;

  if (!pool) {
    try {
      pool = mysql.createPool({
        host: process.env.MYSQL_HOST || '127.0.0.1',
        port: Number(process.env.MYSQL_PORT) || 3306,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        connectTimeout: 5000,
      });
      console.log(`[MYSQL] Initialized connection pool for database: ${process.env.MYSQL_DATABASE}`);
    } catch (err) {
      console.error('[MYSQL ERROR] Failed to initialize pool:', err);
      pool = null;
    }
  }

  return pool;
}

export async function testMySQLConnection(): Promise<{ connected: boolean; error?: string }> {
  const p = getMySQLPool();
  if (!p) {
    return {
      connected: false,
      error: 'MySQL credentials (MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD) not configured.',
    };
  }

  try {
    const conn = await p.getConnection();
    await conn.ping();
    conn.release();
    return { connected: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Connection failed';
    return { connected: false, error: msg };
  }
}

/**
 * Inserts or updates a user profile directly in MySQL
 */
export async function syncUserToMySQL(user: Profile): Promise<boolean> {
  const p = getMySQLPool();
  if (!p) return false;

  try {
    const sql = `
      INSERT INTO users (
        id, email, canonical_email, username, display_name,
        role, website_domain, email_verified, is_suspended, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        email = VALUES(email),
        canonical_email = VALUES(canonical_email),
        username = VALUES(username),
        display_name = VALUES(display_name),
        role = VALUES(role),
        website_domain = VALUES(website_domain),
        email_verified = VALUES(email_verified),
        is_suspended = VALUES(is_suspended);
    `;

    const createdAtDate = user.created_at ? new Date(user.created_at) : new Date();

    await p.execute(sql, [
      user.id,
      user.email,
      user.canonical_email || user.email.toLowerCase(),
      user.username,
      user.display_name,
      user.role === 'admin' ? 'admin' : 'user',
      user.website_domain || null,
      user.email_verified ? 1 : 0,
      user.is_suspended || user.is_banned ? 1 : 0,
      createdAtDate,
    ]);

    console.log(`[MYSQL SYNC] Synced user @${user.username} to MySQL`);
    return true;
  } catch (err) {
    console.error(`[MYSQL ERROR] Failed to sync user @${user.username}:`, err);
    return false;
  }
}

/**
 * Inserts or updates a wallet directly in MySQL
 */
export async function syncWalletToMySQL(wallet: Wallet): Promise<boolean> {
  const p = getMySQLPool();
  if (!p) return false;

  try {
    const sql = `
      INSERT INTO wallets (id, user_id, coin_balance, escrow_balance, updated_at)
      VALUES (?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        coin_balance = VALUES(coin_balance),
        escrow_balance = VALUES(escrow_balance),
        updated_at = NOW();
    `;

    await p.execute(sql, [
      wallet.user_id, // Use user_id as wallet id
      wallet.user_id,
      wallet.coin_balance,
      wallet.escrow_balance,
    ]);

    return true;
  } catch (err) {
    console.error(`[MYSQL ERROR] Failed to sync wallet for user ${wallet.user_id}:`, err);
    return false;
  }
}

/**
 * Inserts or updates a campaign in MySQL
 */
export async function syncCampaignToMySQL(campaign: Campaign): Promise<boolean> {
  const p = getMySQLPool();
  if (!p) return false;

  try {
    const sql = `
      INSERT INTO campaigns (
        id, creator_id, platform, mode, action_type, title,
        target_url, required_duration_sec, target_quantity,
        completed_quantity, cost_per_action, escrow_remaining,
        status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        target_url = VALUES(target_url),
        completed_quantity = VALUES(completed_quantity),
        escrow_remaining = VALUES(escrow_remaining),
        status = VALUES(status);
    `;

    const createdAtDate = campaign.created_at ? new Date(campaign.created_at) : new Date();

    await p.execute(sql, [
      campaign.id,
      campaign.creator_id,
      campaign.platform || 'website',
      campaign.mode || 'credit_paid',
      campaign.action_type || 'view',
      campaign.title,
      campaign.target_url,
      campaign.required_duration_sec || 30,
      campaign.target_quantity || 100,
      campaign.completed_quantity || 0,
      campaign.cost_per_action || 15,
      campaign.escrow_remaining || 0,
      campaign.status || 'active',
      createdAtDate,
    ]);

    return true;
  } catch (err) {
    console.error(`[MYSQL ERROR] Failed to sync campaign ${campaign.id}:`, err);
    return false;
  }
}

/**
 * Deletes a user and cascades deletion in MySQL
 */
export async function deleteUserFromMySQL(userId: string): Promise<boolean> {
  const p = getMySQLPool();
  if (!p) return false;

  try {
    await p.execute('DELETE FROM users WHERE id = ?', [userId]);
    console.log(`[MYSQL DELETE] User ${userId} deleted from MySQL`);
    return true;
  } catch (err) {
    console.error(`[MYSQL ERROR] Failed to delete user ${userId} from MySQL:`, err);
    return false;
  }
}

/**
 * Updates ban/suspension status in MySQL
 */
export async function setUserSuspensionInMySQL(userId: string, isSuspended: boolean): Promise<boolean> {
  const p = getMySQLPool();
  if (!p) return false;

  try {
    await p.execute('UPDATE users SET is_suspended = ? WHERE id = ?', [isSuspended ? 1 : 0, userId]);
    return true;
  } catch (err) {
    console.error(`[MYSQL ERROR] Failed to update suspension for ${userId}:`, err);
    return false;
  }
}

/**
 * Syncs all current state (users, wallets, campaigns) to MySQL in bulk
 */
export async function syncAllStateToMySQL(
  profiles: Profile[],
  wallets: Wallet[],
  campaigns: Campaign[]
): Promise<{ success: boolean; usersSynced: number; walletsSynced: number; campaignsSynced: number; error?: string }> {
  const p = getMySQLPool();
  if (!p) {
    return {
      success: false,
      usersSynced: 0,
      walletsSynced: 0,
      campaignsSynced: 0,
      error: 'MySQL not configured or reachable.',
    };
  }

  let usersSynced = 0;
  let walletsSynced = 0;
  let campaignsSynced = 0;

  try {
    // 1. Sync users
    for (const u of profiles) {
      const ok = await syncUserToMySQL(u);
      if (ok) usersSynced++;
    }

    // 2. Sync wallets
    for (const w of wallets) {
      const ok = await syncWalletToMySQL(w);
      if (ok) walletsSynced++;
    }

    // 3. Sync campaigns
    for (const c of campaigns) {
      const ok = await syncCampaignToMySQL(c);
      if (ok) campaignsSynced++;
    }

    console.log(`[MYSQL BULK SYNC] Completed: ${usersSynced} users, ${walletsSynced} wallets, ${campaignsSynced} campaigns`);
    return {
      success: true,
      usersSynced,
      walletsSynced,
      campaignsSynced,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Bulk sync failed';
    return {
      success: false,
      usersSynced,
      walletsSynced,
      campaignsSynced,
      error: msg,
    };
  }
}
