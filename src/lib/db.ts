import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dns from 'dns';
import {
  Profile,
  Wallet,
  CreditLedgerItem,
  Campaign,
  ExchangeSession,
  SocialAccount,
  Referral,
  FraudReport,
  SiteIntegrations,
  AdminAuditLog,
  UserNotification,
  PlatformChannel,
  CampaignMode,
  ActionType,
  FraudReasonCategory,
  AdminUserSummary,
  VerifiedAsset,
  BlockedDomainEntry,
  AssetType,
  ReciprocalReturnVisit,
  EngagementEmailLog,
} from './types';
import { APP_CONFIG, STREAK_REWARDS } from './constants';
import { isUrlAllowedForRegisteredWebsite } from './domain-validator';
import { sanitizeTargetUrl } from './url-sanitizer';
import { normalizeEmail } from './email-normalization';
import { cleanGscToken } from './utils';
import {
  isMySQLEnabled,
  syncUserToMySQL,
  syncWalletToMySQL,
  syncCampaignToMySQL,
  deleteUserFromMySQL,
  setUserSuspensionInMySQL,
  syncAllStateToMySQL,
  testMySQLConnection,
} from './mysql';

interface DBState {
  profiles: Profile[];
  wallets: Wallet[];
  ledger: CreditLedgerItem[];
  campaigns: Campaign[];
  sessions: ExchangeSession[];
  socialAccounts: SocialAccount[];
  referrals: Referral[];
  fraudReports: FraudReport[];
  notifications: UserNotification[];
  siteIntegrations: SiteIntegrations;
  auditLogs: AdminAuditLog[];
  verifiedAssets?: VerifiedAsset[];
  blockedDomains?: BlockedDomainEntry[];
  bannedEmails?: string[];
  bannedIps?: string[];
  reciprocalReturns?: ReciprocalReturnVisit[];
  engagementEmails?: EngagementEmailLog[];
  lastInactivitySweepAt?: string;
}

export interface StoragePaths {
  primaryDir: string;
  primaryFile: string;
  backupFile: string;
  fallbackFile: string;
}

export function resolveStoragePaths(): StoragePaths {
  const localFallbackDir = path.join(process.cwd(), '.trafiloop-data');
  const localFallbackFile = path.join(localFallbackDir, 'store.json');

  // 1. Explicit custom path via environment variable (e.g. Hostinger custom mount)
  if (process.env.TRAFILOOP_DATA_DIR && process.env.TRAFILOOP_DATA_DIR.trim()) {
    const dir = process.env.TRAFILOOP_DATA_DIR.trim();
    return {
      primaryDir: dir,
      primaryFile: path.join(dir, 'store.json'),
      backupFile: path.join(dir, 'store.backup.json'),
      fallbackFile: localFallbackFile,
    };
  }

  // 2. Hostinger / Linux production user persistent directory
  // Hostinger Web App builds run in /home/u740757898/domains/trafiloop.org/hbuilds/source/
  // The home directory (/home/u740757898) survives ALL git pushes, rebuilds, and commits!
  const home = process.env.HOME || process.env.USERPROFILE || '';
  if (process.platform === 'linux' && home && home !== '/' && fs.existsSync(home)) {
    const persistentDir = path.join(home, 'trafiloop-persistent-data');
    return {
      primaryDir: persistentDir,
      primaryFile: path.join(persistentDir, 'store.json'),
      backupFile: path.join(persistentDir, 'store.backup.json'),
      fallbackFile: localFallbackFile,
    };
  }

  // 3. Default local development directory
  return {
    primaryDir: localFallbackDir,
    primaryFile: localFallbackFile,
    backupFile: path.join(localFallbackDir, 'store.backup.json'),
    fallbackFile: localFallbackFile,
  };
}


// Initial seed data
const SEED_CREATOR_ID = '00000000-0000-0000-0000-000000000002';
const ADMIN_ID = '00000000-0000-0000-0000-000000000001';

// In-Memory Mutex Lock for Atomic Concurrency Protection
const completingSessions = new Set<string>();

const INITIAL_STATE: DBState = {
  profiles: [
    {
      id: ADMIN_ID,
      username: 'sysadmin',
      display_name: 'Lead Security Administrator',
      bio: 'TrafiLoop Chief Security & Operations Overseer.',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
      email: 'admin@trafiloop.org',
      canonical_email: 'admin@trafiloop.org',
      email_verified: true,
      referral_code: 'SYSADMIN',
      referred_by: null,
      welcome_bonus_claimed: true,
      trust_score: 100,
      streak_count: 30,
      last_streak_at: new Date().toISOString(),
      is_suspended: false,
      campaign_trusted: true,
      campaign_approval_status: 'approved',
      role: 'admin',
      created_at: new Date('2026-01-01').toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: SEED_CREATOR_ID,
      username: 'trafiloop_official',
      display_name: 'TrafiLoop Verified Creator',
      bio: 'Official high-retention traffic pool and verified test publisher.',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      email: 'verified-creator@trafiloop.org',
      email_verified: true,
      referral_code: 'TRAFIOFFICIAL',
      referred_by: null,
      welcome_bonus_claimed: true,
      trust_score: 100,
      streak_count: 7,
      last_streak_at: new Date().toISOString(),
      is_suspended: false,
      campaign_trusted: true,
      campaign_approval_status: 'approved',
      role: 'user',
      created_at: new Date('2026-01-01').toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  wallets: [
    {
      user_id: ADMIN_ID,
      coin_balance: 100000,
      escrow_balance: 0,
      updated_at: new Date().toISOString(),
    },
    {
      user_id: SEED_CREATOR_ID,
      coin_balance: 50000,
      escrow_balance: 25000,
      updated_at: new Date().toISOString(),
    },
  ],
  ledger: [
    {
      id: 'led-seed-001',
      user_id: SEED_CREATOR_ID,
      transaction_type: 'welcome_bonus',
      amount: 100,
      balance_after: 100,
      metadata: { reason: 'System seed initialization' },
      created_at: new Date('2026-01-01').toISOString(),
    },
  ],
  campaigns: [
    {
      id: '11111111-1111-1111-1111-111111111111',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'website',
      mode: 'credit_paid',
      action_type: 'view',
      title: 'Oklaa Blog - Tech, Architecture & Web Performance Insights',
      target_url: 'https://oklaablog.blogspot.com/',
      required_duration_sec: 30,
      target_quantity: 500,
      completed_quantity: 34,
      cost_per_action: 15,
      escrow_remaining: 6990,
      status: 'active',
      is_platform_sponsored: true,
      priority_score: 100,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '11111111-1111-1111-1111-222222222222',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'website',
      mode: 'reciprocal_1to1',
      action_type: 'view',
      title: 'Oklaa Blog - 1:1 Reciprocal Web Traffic Exchange Loop',
      target_url: 'https://oklaablog.blogspot.com/',
      required_duration_sec: 30,
      target_quantity: 250,
      completed_quantity: 58,
      cost_per_action: 0,
      escrow_remaining: 0,
      status: 'active',
      is_platform_sponsored: true,
      priority_score: 100,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '22222222-2222-2222-2222-111111111111',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'youtube',
      mode: 'credit_paid',
      action_type: 'watch_like',
      title: 'Next.js 15 Masterclass: Zero-Reload High-Speed Web Architecture',
      target_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      required_duration_sec: 45,
      target_quantity: 300,
      completed_quantity: 42,
      cost_per_action: 25,
      escrow_remaining: 6450,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'youtube',
      mode: 'reciprocal_1to1',
      action_type: 'watch_subscribe',
      title: 'Tech Pioneers Channel - 1:1 Reciprocal Subscriber Loop',
      target_url: 'https://www.youtube.com/@trafiloop-official',
      required_duration_sec: 60,
      target_quantity: 150,
      completed_quantity: 71,
      cost_per_action: 0,
      escrow_remaining: 0,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '33333333-3333-3333-3333-111111111111',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'instagram',
      mode: 'credit_paid',
      action_type: 'watch_like',
      title: 'Modern UI/UX Motion Design & Micro-Interactions Reel',
      target_url: 'https://www.instagram.com/reel/C8_official_design',
      required_duration_sec: 30,
      target_quantity: 400,
      completed_quantity: 94,
      cost_per_action: 20,
      escrow_remaining: 6120,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: '44444444-4444-4444-4444-111111111111',
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'tiktok',
      mode: 'credit_paid',
      action_type: 'watch_like',
      title: 'Instant Page Loads & Web Performance Hacks in 30 Seconds',
      target_url: 'https://www.tiktok.com/@trafiloop/video/7123456789012345678',
      required_duration_sec: 30,
      target_quantity: 200,
      completed_quantity: 53,
      cost_per_action: 20,
      escrow_remaining: 2940,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  sessions: [],
  socialAccounts: [
    {
      id: 'soc-seed-yt',
      user_id: SEED_CREATOR_ID,
      platform: 'youtube',
      platform_user_id: 'UC_trafiloop_official',
      handle: '@trafiloop-official',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      is_connected: true,
      verified_at: new Date().toISOString(),
    },
  ],
  referrals: [],
  fraudReports: [],
  notifications: [],
  siteIntegrations: {
    id: 1,
    google_site_verification_tag: 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI',
    google_adsense_publisher_id: 'ca-pub-9876543210987654',
    google_adsense_head_script: '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9876543210987654" crossorigin="anonymous"></script>',
    adsense_enabled: true,
    ad_slot_dashboard_banner: '8765432109',
    ad_slot_viewer_sidebar: '1234567890',
    platform_liquidity_enabled: true,
    updated_by: ADMIN_ID,
    updated_at: new Date().toISOString(),
  },
  auditLogs: [
    {
      id: 'log-seed-001',
      admin_id: ADMIN_ID,
      admin_username: 'sysadmin',
      action: 'SYSTEM_INITIALIZATION',
      target_id: 'trafiloop.org',
      details: { message: 'Initialized seed data and verified GSC verification tag' },
      created_at: new Date().toISOString(),
    },
  ],
  verifiedAssets: [
    {
      id: 'asset-seed-001',
      user_id: SEED_CREATOR_ID,
      asset_type: 'website',
      identifier: 'oklaablog.blogspot.com',
      verification_token: 'trafiloop-verify-seed-001',
      status: 'verified',
      verified_at: new Date('2026-01-01').toISOString(),
      created_at: new Date('2026-01-01').toISOString(),
      updated_at: new Date('2026-01-01').toISOString(),
    },
    {
      id: 'asset-seed-002',
      user_id: ADMIN_ID,
      asset_type: 'website',
      identifier: 'trafiloop.org',
      verification_token: 'trafiloop-verify-admin-001',
      status: 'verified',
      verified_at: new Date('2026-01-01').toISOString(),
      created_at: new Date('2026-01-01').toISOString(),
      updated_at: new Date('2026-01-01').toISOString(),
    },
  ],
  blockedDomains: [],
  bannedEmails: [],
  bannedIps: [],
  reciprocalReturns: [],
  engagementEmails: [],
};

class DatabaseManager {
  private state: DBState;

  constructor() {
    this.state = this.load();
    this.persist();
  }

  private sanitizeState(parsed: any): DBState {
    if (!parsed || typeof parsed !== 'object') {
      return JSON.parse(JSON.stringify(INITIAL_STATE));
    }
    if (!Array.isArray(parsed.profiles)) parsed.profiles = [];
    if (!Array.isArray(parsed.wallets)) parsed.wallets = [];
    if (!Array.isArray(parsed.ledger)) parsed.ledger = [];
    if (!Array.isArray(parsed.campaigns)) parsed.campaigns = [];
    if (!Array.isArray(parsed.sessions)) parsed.sessions = [];
    if (!Array.isArray(parsed.socialAccounts)) parsed.socialAccounts = [];
    if (!Array.isArray(parsed.referrals)) parsed.referrals = [];
    if (!Array.isArray(parsed.fraudReports)) parsed.fraudReports = [];
    if (!Array.isArray(parsed.notifications)) parsed.notifications = [];
    if (!Array.isArray(parsed.auditLogs)) parsed.auditLogs = [];
    if (!Array.isArray(parsed.bannedEmails)) parsed.bannedEmails = [];
    if (!Array.isArray(parsed.bannedIps)) parsed.bannedIps = [];
    if (!Array.isArray(parsed.reciprocalReturns)) parsed.reciprocalReturns = [];
    if (!Array.isArray(parsed.engagementEmails)) parsed.engagementEmails = [];

    // Enforce Single Sole Administrator Policy:
    // Only admin@trafiloop.org holds role === 'admin'. Demote all others to role === 'user'.
    let adminFound = false;
    parsed.profiles.forEach((p: Profile) => {
      const isSoleAdmin = (p.email && p.email.toLowerCase() === 'admin@trafiloop.org') || p.id === ADMIN_ID;
      if (isSoleAdmin) {
        adminFound = true;
        p.id = ADMIN_ID;
        p.email = 'admin@trafiloop.org';
        p.canonical_email = 'admin@trafiloop.org';
        p.role = 'admin';
        p.email_verified = true;
        p.is_suspended = false;
        p.is_banned = false;
        p.campaign_trusted = true;
        p.campaign_approval_status = 'approved';
      } else if (p.id === SEED_CREATOR_ID) {
        p.campaign_trusted = true;
        p.campaign_approval_status = 'approved';
      } else if (p.role === 'admin') {
        // Demote ANY other admin back to normal user
        p.role = 'user';
      }
    });

    if (!adminFound) {
      parsed.profiles.unshift(INITIAL_STATE.profiles[0]);
    }
    const hasSeedCreator = parsed.profiles.some((p: Profile) => p.id === SEED_CREATOR_ID || p.username === 'trafiloop_official');
    if (!hasSeedCreator) {
      parsed.profiles.push(INITIAL_STATE.profiles[1]);
    }

    // Ensure wallets for admin and seed creator
    if (!parsed.wallets.some((w: Wallet) => w.user_id === ADMIN_ID)) {
      parsed.wallets.push(INITIAL_STATE.wallets[0]);
    }
    if (!parsed.wallets.some((w: Wallet) => w.user_id === SEED_CREATOR_ID)) {
      parsed.wallets.push(INITIAL_STATE.wallets[1]);
    }

    if (parsed.siteIntegrations) {
      if (parsed.siteIntegrations.platform_liquidity_enabled === undefined) {
        parsed.siteIntegrations.platform_liquidity_enabled = true;
      }
      const currentGsc = parsed.siteIntegrations.google_site_verification_tag || '';
      if (!currentGsc || currentGsc.includes('trafiloop-official-gsc-auth-key-2026')) {
        parsed.siteIntegrations.google_site_verification_tag = 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';
      } else {
        parsed.siteIntegrations.google_site_verification_tag = cleanGscToken(currentGsc) || 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';
      }
    } else {
      parsed.siteIntegrations = INITIAL_STATE.siteIntegrations;
    }

    if (Array.isArray(parsed.campaigns)) {
      const nowIso = new Date().toISOString();
      parsed.campaigns.forEach((c: Campaign) => {
        if (c.creator_id === SEED_CREATOR_ID && c.is_platform_sponsored === undefined) {
          c.is_platform_sponsored = true;
          c.priority_score = 100;
        }
        const creator = parsed.profiles.find((p: Profile) => p.id === c.creator_id);
        const isExempt =
          c.creator_id === SEED_CREATOR_ID ||
          c.is_platform_sponsored ||
          creator?.role === 'admin';
        if (isExempt) return;

        if (c.status === 'active' || c.status === 'pending_review') {
          const urlCheck = sanitizeTargetUrl(c.target_url);
          const creatorBlocked = Boolean(
            creator &&
              (creator.is_banned ||
                creator.is_suspended ||
                creator.campaign_approval_status === 'rejected_spam')
          );
          if (!urlCheck.valid || creatorBlocked) {
            c.status = 'rejected';
            c.review_note =
              urlCheck.error ||
              'Removed automatically by platform safety and spam-email filter.';
            c.updated_at = nowIso;
            if (c.escrow_remaining > 0 && creator) {
              const w = parsed.wallets?.find((wallet: Wallet) => wallet.user_id === creator.id);
              if (w) {
                w.escrow_balance = Math.max(0, w.escrow_balance - c.escrow_remaining);
                w.coin_balance += c.escrow_remaining;
                w.updated_at = nowIso;
              }
              c.escrow_remaining = 0;
            }
            return;
          }

          // Require one-time human admin approval on any legacy unreviewed member campaign
          if (c.status === 'active' && !creator?.campaign_trusted && !c.reviewed_at) {
            c.status = 'pending_review';
            c.review_note =
              'Held for one-time admin email review before appearing in the public exchange queue.';
            c.updated_at = nowIso;
            if (creator && creator.campaign_approval_status !== 'rejected_spam') {
              creator.campaign_approval_status = 'pending';
            }
          }
        }
      });
    }

    if (!Array.isArray(parsed.verifiedAssets)) {
      parsed.verifiedAssets = [...(INITIAL_STATE.verifiedAssets || [])];
    } else {
      if (!parsed.verifiedAssets.some((a: VerifiedAsset) => a.identifier === 'oklaablog.blogspot.com')) {
        parsed.verifiedAssets.push(INITIAL_STATE.verifiedAssets![0]);
      }
    }

    if (!Array.isArray(parsed.blockedDomains)) {
      parsed.blockedDomains = [];
    }

    return parsed as DBState;
  }

  private load(): DBState {
    const paths = resolveStoragePaths();

    // 1. Ensure directory exists
    try {
      if (!fs.existsSync(paths.primaryDir)) {
        fs.mkdirSync(paths.primaryDir, { recursive: true });
      }
    } catch (err) {
      console.warn('[DB] Could not create primary storage dir:', paths.primaryDir, err);
    }

    // 2. Migration Check: If primary store doesn't exist, but fallback store exists, migrate it
    if (!fs.existsSync(paths.primaryFile) && paths.primaryFile !== paths.fallbackFile && fs.existsSync(paths.fallbackFile)) {
      try {
        console.log(`[DB Migration] Migrating existing database from ${paths.fallbackFile} to persistent ${paths.primaryFile}`);
        const existingData = fs.readFileSync(paths.fallbackFile, 'utf-8');
        fs.writeFileSync(paths.primaryFile, existingData, 'utf-8');
      } catch (err) {
        console.warn('[DB Migration] Could not copy existing local data to persistent location:', err);
      }
    }

    // 3. Read primary file
    if (fs.existsSync(paths.primaryFile)) {
      try {
        const raw = fs.readFileSync(paths.primaryFile, 'utf-8');
        const parsed = JSON.parse(raw);
        console.log(`[DB] Successfully loaded database from persistent storage: ${paths.primaryFile} (${parsed.profiles?.length || 0} users)`);
        return this.sanitizeState(parsed);
      } catch (err) {
        console.error(`[DB Error] Failed to parse primary DB file ${paths.primaryFile}:`, err);
      }
    }

    // 4. Try backup file
    if (fs.existsSync(paths.backupFile)) {
      try {
        console.log(`[DB Recovery] Restoring from backup file: ${paths.backupFile}`);
        const raw = fs.readFileSync(paths.backupFile, 'utf-8');
        const parsed = JSON.parse(raw);
        return this.sanitizeState(parsed);
      } catch (err) {
        console.error('[DB Error] Failed to parse backup DB file:', err);
      }
    }

    // 5. Try local fallback file
    if (fs.existsSync(paths.fallbackFile)) {
      try {
        const raw = fs.readFileSync(paths.fallbackFile, 'utf-8');
        const parsed = JSON.parse(raw);
        return this.sanitizeState(parsed);
      } catch (err) {
        console.error('[DB Error] Failed to parse fallback DB file:', err);
      }
    }

    // 6. Fresh initialization
    console.log('[DB] No database found anywhere. Initializing fresh persistent database at:', paths.primaryFile);
    const fresh = JSON.parse(JSON.stringify(INITIAL_STATE));
    try {
      fs.writeFileSync(paths.primaryFile, JSON.stringify(fresh, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[DB] Could not write initial state to primaryFile:', err);
    }
    return fresh;
  }

  private persist() {
    const paths = resolveStoragePaths();
    const jsonStr = JSON.stringify(this.state, null, 2);

    try {
      if (!fs.existsSync(paths.primaryDir)) {
        fs.mkdirSync(paths.primaryDir, { recursive: true });
      }
      
      // Atomic write using unique temporary file to eliminate concurrent read collisions
      const tmpFile = `${paths.primaryFile}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpFile, jsonStr, 'utf-8');
      try {
        fs.renameSync(tmpFile, paths.primaryFile);
      } catch {
        // Fallback for Windows in-use file lock
        fs.copyFileSync(tmpFile, paths.primaryFile);
        try { fs.unlinkSync(tmpFile); } catch {}
      }

      // Rolling backup
      try {
        fs.writeFileSync(paths.backupFile, jsonStr, 'utf-8');
      } catch {
        // Non-fatal
      }

      // Sync to fallback location if separate
      if (paths.fallbackFile !== paths.primaryFile) {
        try {
          const fallbackDir = path.dirname(paths.fallbackFile);
          if (!fs.existsSync(fallbackDir)) {
            fs.mkdirSync(fallbackDir, { recursive: true });
          }
          fs.writeFileSync(paths.fallbackFile, jsonStr, 'utf-8');
        } catch {
          // Non-fatal
        }
      }
    } catch (err) {
      console.error('[DB Persist Error] Failed to write to primary path:', paths.primaryFile, err);
      try {
        const fallbackDir = path.dirname(paths.fallbackFile);
        if (!fs.existsSync(fallbackDir)) {
          fs.mkdirSync(fallbackDir, { recursive: true });
        }
        fs.writeFileSync(paths.fallbackFile, jsonStr, 'utf-8');
      } catch (err2) {
        console.error('[DB Persist Fatal] Could not write to fallback path either:', err2);
      }
    }
  }

  getDatabaseStorageInfo() {
    const paths = resolveStoragePaths();
    const exists = fs.existsSync(paths.primaryFile);
    return {
      storagePath: paths.primaryFile,
      backupPath: paths.backupFile,
      isPersistent: paths.primaryFile.includes('trafiloop-persistent-data') || Boolean(process.env.TRAFILOOP_DATA_DIR),
      userCount: this.state.profiles.length,
      walletCount: this.state.wallets.length,
      campaignCount: this.state.campaigns.length,
      sessionCount: this.state.sessions.length,
      ledgerCount: this.state.ledger.length,
      fileSizeBytes: exists ? fs.statSync(paths.primaryFile).size : 0,
      lastModified: exists ? fs.statSync(paths.primaryFile).mtime.toISOString() : null,
    };
  }

  getAllProfiles(): Profile[] {
    return [...this.state.profiles];
  }

  getAllWallets(): Wallet[] {
    return [...this.state.wallets];
  }

  getAllCampaigns(): Campaign[] {
    return [...this.state.campaigns];
  }

  exportDatabaseBackup(): DBState {
    return JSON.parse(JSON.stringify(this.state));
  }

  importDatabaseBackup(adminId: string, backupData: Partial<DBState>): { success: boolean; error?: string; restoredUsers?: number } {
    const admin = this.getProfileById(adminId);
    if (!admin || admin.role !== 'admin') {
      return { success: false, error: 'Unauthorized: Admin privileges required.' };
    }

    if (!backupData || typeof backupData !== 'object') {
      return { success: false, error: 'Invalid backup data format.' };
    }

    const sanitized = this.sanitizeState(backupData);
    this.state = sanitized;
    this.persist();

    this.logAdminAction(adminId, 'DATABASE_RESTORE', 'trafiloop.org', {
      userCount: sanitized.profiles.length,
      campaignCount: sanitized.campaigns.length,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
      restoredUsers: sanitized.profiles.length,
    };
  }

  // --- Profiles ---
  getProfileById(id: string): Profile | undefined {
    return this.state.profiles.find((p) => p.id === id);
  }

  getProfileByEmail(email: string): Profile | undefined {
    const clean = email.toLowerCase().trim();
    if (clean === 'admin@trafiloop.org') {
      const admin = this.state.profiles.find((p) => p.email.toLowerCase() === 'admin@trafiloop.org' || p.id === ADMIN_ID);
      if (admin) return admin;
    }
    return this.state.profiles.find((p) => p.email.toLowerCase() === clean);
  }

  getProfileByCanonicalEmail(canonicalEmail: string): Profile | undefined {
    const target = canonicalEmail.toLowerCase().trim();
    if (target === 'admin@trafiloop.org') {
      const admin = this.state.profiles.find((p) => p.email.toLowerCase() === 'admin@trafiloop.org' || p.id === ADMIN_ID);
      if (admin) return admin;
    }
    return this.state.profiles.find((p) => {
      if (p.canonical_email && p.canonical_email.toLowerCase() === target) {
        return true;
      }
      return normalizeEmail(p.email).canonicalEmail === target;
    });
  }

  getProfileByUsername(username: string): Profile | undefined {
    const clean = username.toLowerCase().trim();
    if (clean === 'admin' || clean === 'sysadmin') {
      const admin = this.state.profiles.find((p) => p.email.toLowerCase() === 'admin@trafiloop.org' || p.id === ADMIN_ID);
      if (admin) return admin;
    }
    return this.state.profiles.find((p) => p.username.toLowerCase() === clean);
  }

  createProfile(profile: Profile, initialCoins = 0): Profile {
    if (!profile.canonical_email) {
      profile.canonical_email = normalizeEmail(profile.email).canonicalEmail;
    }

    // Generate 6-digit code and secure cryptographic token
    if (!profile.email_verified) {
      profile.email_verification_code = Math.floor(100000 + Math.random() * 900000).toString();
      profile.email_verification_token = crypto.randomBytes(32).toString('hex');
      profile.email_verification_expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    }

    this.state.profiles.push(profile);
    const newWallet = {
      user_id: profile.id,
      coin_balance: initialCoins,
      escrow_balance: 0,
      updated_at: new Date().toISOString(),
    };
    this.state.wallets.push(newWallet);
    this.persist();

    // Asynchronously sync new registration directly to Hostinger MySQL
    if (isMySQLEnabled()) {
      syncUserToMySQL(profile).catch((err) => console.warn('[MySQL Sync Error]', err));
      syncWalletToMySQL(newWallet).catch((err) => console.warn('[MySQL Sync Error]', err));
    }

    return profile;
  }

  generateVerificationDetails(userId: string): { code: string; token: string; expiresAt: string } | null {
    const profile = this.getProfileById(userId);
    if (!profile) return null;

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    profile.email_verification_code = code;
    profile.email_verification_token = token;
    profile.email_verification_expires_at = expiresAt;
    profile.updated_at = new Date().toISOString();
    this.persist();

    return { code, token, expiresAt };
  }

  verifyEmailWithToken(token: string): { success: boolean; error?: string; user?: Profile; creditsAdded?: number } {
    if (!token || token.trim().length < 10) {
      return { success: false, error: 'Invalid verification token.' };
    }

    const cleanToken = token.trim();
    const profile = this.state.profiles.find((p) => p.email_verification_token === cleanToken);
    if (!profile) {
      return { success: false, error: 'Verification token not found or already used. Please request a new code.' };
    }

    if (profile.email_verification_expires_at && new Date() > new Date(profile.email_verification_expires_at)) {
      return { success: false, error: 'Verification link has expired. Please request a new verification code.' };
    }

    profile.email_verified = true;
    profile.email_verification_token = undefined;
    profile.email_verification_code = undefined;
    profile.email_verification_expires_at = undefined;
    profile.updated_at = new Date().toISOString();

    let creditsAdded = 0;
    if (!profile.welcome_bonus_claimed) {
      const wallet = this.getWallet(profile.id);
      if (wallet) {
        wallet.coin_balance += APP_CONFIG.welcomeBonusCredits;
        wallet.updated_at = new Date().toISOString();
        creditsAdded = APP_CONFIG.welcomeBonusCredits;
        profile.welcome_bonus_claimed = true;

        this.state.ledger.unshift({
          id: 'led-' + crypto.randomUUID(),
          user_id: profile.id,
          transaction_type: 'welcome_bonus',
          amount: APP_CONFIG.welcomeBonusCredits,
          balance_after: wallet.coin_balance,
          metadata: { note: 'Atomic New User Welcome Starter Bonus (1-Click Token Verified)' },
          created_at: new Date().toISOString(),
        });
      }
    }

    this.persist();
    return { success: true, user: profile, creditsAdded };
  }

  verifyEmailWithCode(
    emailOrUserId: string,
    code: string
  ): { success: boolean; error?: string; user?: Profile; creditsAdded?: number } {
    if (!code || code.trim().length !== 6) {
      return { success: false, error: 'Please enter a valid 6-digit verification code.' };
    }

    const cleanInput = emailOrUserId.trim().toLowerCase();
    const cleanCode = code.trim();

    const profile =
      this.getProfileById(emailOrUserId) ||
      this.getProfileByEmail(cleanInput) ||
      this.getProfileByCanonicalEmail(cleanInput);

    if (!profile) {
      return { success: false, error: 'User account not found.' };
    }

    if (profile.email_verified) {
      return { success: true, user: profile, creditsAdded: 0 };
    }

    if (!profile.email_verification_code) {
      return { success: false, error: 'No verification code active for this account. Please request a new code.' };
    }

    if (profile.email_verification_expires_at && new Date() > new Date(profile.email_verification_expires_at)) {
      return { success: false, error: 'Verification code has expired. Please click "Resend Code" below.' };
    }

    if (profile.email_verification_code !== cleanCode) {
      return { success: false, error: 'Incorrect 6-digit verification code. Please check your inbox and try again.' };
    }

    profile.email_verified = true;
    profile.email_verification_code = undefined;
    profile.email_verification_token = undefined;
    profile.email_verification_expires_at = undefined;
    profile.updated_at = new Date().toISOString();

    let creditsAdded = 0;
    if (!profile.welcome_bonus_claimed) {
      const wallet = this.getWallet(profile.id);
      if (wallet) {
        wallet.coin_balance += APP_CONFIG.welcomeBonusCredits;
        wallet.updated_at = new Date().toISOString();
        creditsAdded = APP_CONFIG.welcomeBonusCredits;
        profile.welcome_bonus_claimed = true;

        this.state.ledger.unshift({
          id: 'led-' + crypto.randomUUID(),
          user_id: profile.id,
          transaction_type: 'welcome_bonus',
          amount: APP_CONFIG.welcomeBonusCredits,
          balance_after: wallet.coin_balance,
          metadata: { note: 'Atomic New User Welcome Starter Bonus (6-Digit Code Verified)' },
          created_at: new Date().toISOString(),
        });
      }
    }

    this.persist();
    return { success: true, user: profile, creditsAdded };
  }

  updateProfile(id: string, updates: Partial<Profile>): Profile | undefined {
    const idx = this.state.profiles.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    this.state.profiles[idx] = {
      ...this.state.profiles[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.persist();
    return this.state.profiles[idx];
  }

  verifyEmail(userId: string): { success: boolean; welcomeClaimed: boolean; creditsAdded: number } {
    const profile = this.getProfileById(userId);
    if (!profile) return { success: false, welcomeClaimed: false, creditsAdded: 0 };

    profile.email_verified = true;
    profile.updated_at = new Date().toISOString();

    let creditsAdded = 0;
    // Atomic Welcome Bonus Claim upon verification
    if (!profile.welcome_bonus_claimed) {
      const wallet = this.getWallet(userId);
      if (wallet) {
        wallet.coin_balance += APP_CONFIG.welcomeBonusCredits;
        wallet.updated_at = new Date().toISOString();
        creditsAdded = APP_CONFIG.welcomeBonusCredits;

        profile.welcome_bonus_claimed = true;

        this.state.ledger.unshift({
          id: 'led-' + crypto.randomUUID(),
          user_id: userId,
          transaction_type: 'welcome_bonus',
          amount: APP_CONFIG.welcomeBonusCredits,
          balance_after: wallet.coin_balance,
          metadata: { note: 'Atomic New User Welcome Starter Bonus' },
          created_at: new Date().toISOString(),
        });
      }
    }

    this.persist();
    return { success: true, welcomeClaimed: true, creditsAdded };
  }

  // --- Wallets & Ledger ---
  getWallet(userId: string): Wallet | undefined {
    let wallet = this.state.wallets.find((w) => w.user_id === userId);
    if (!wallet && this.getProfileById(userId)) {
      wallet = {
        user_id: userId,
        coin_balance: 0,
        escrow_balance: 0,
        updated_at: new Date().toISOString(),
      };
      this.state.wallets.push(wallet);
      this.persist();
    }
    return wallet;
  }

  getLedger(userId: string): CreditLedgerItem[] {
    return this.state.ledger
      .filter((l) => l.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getUserAnalytics(userId: string) {
    const ledger = this.getLedger(userId);
    const userCampaigns = this.getUserCampaigns(userId);
    const userCampaignIds = new Set(userCampaigns.map((c) => c.id));

    // Sessions completed as a viewer (browsing other websites)
    const viewerSessions = this.state.sessions.filter(
      (s) => s.viewer_id === userId && s.status === 'completed'
    );
    const totalStarted = this.state.sessions.filter((s) => s.viewer_id === userId).length;

    // Sessions delivered to user's campaigns
    const deliveredSessions = this.state.sessions.filter(
      (s) => userCampaignIds.has(s.campaign_id) && s.status === 'completed'
    );

    // Filter 'earn' transactions from exchange
    const earnTransactions = ledger.filter((l) => l.transaction_type === 'earn');
    const totalCreditsEarned = earnTransactions.reduce((acc, t) => acc + (t.amount || 0), 0);
    const totalViewsDelivered = deliveredSessions.length;
    const totalActivity = earnTransactions.length + viewerSessions.length + totalViewsDelivered;

    // Calculate 7-day data (past 7 days including today)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const data7d: Array<{ label: string; date: string; earned: number; received: number; dwellAvg: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const label = dayNames[d.getDay()];

      // Credits earned on this date
      const dayEarned = earnTransactions
        .filter((l) => l.created_at.startsWith(dateStr))
        .reduce((sum, l) => sum + (l.amount || 0), 0);

      // Views delivered on this date
      const dayReceived = deliveredSessions.filter((s) => (s.completed_at || s.started_at).startsWith(dateStr)).length;

      // Viewer sessions on this date
      const dayViewerSessions = viewerSessions.filter((s) => (s.completed_at || s.started_at).startsWith(dateStr));
      const dwellAvg =
        dayViewerSessions.length > 0
          ? Math.round(
              dayViewerSessions.reduce((sum, s) => sum + s.accumulated_active_sec, 0) /
                dayViewerSessions.length
            )
          : 0;

      data7d.push({
        label,
        date: dateStr,
        earned: dayEarned,
        received: dayReceived,
        dwellAvg,
      });
    }

    // Calculate 30-day data (4 weeks: W1, W2, W3, W4)
    const data30d: Array<{ label: string; date: string; earned: number; received: number; dwellAvg: number }> = [];
    for (let w = 3; w >= 0; w--) {
      const startMs = now.getTime() - (w + 1) * 7 * 24 * 60 * 60 * 1000;
      const endMs = now.getTime() - w * 7 * 24 * 60 * 60 * 1000;

      const weekEarned = earnTransactions
        .filter((l) => {
          const t = new Date(l.created_at).getTime();
          return t >= startMs && t < endMs;
        })
        .reduce((sum, l) => sum + (l.amount || 0), 0);

      const weekReceived = deliveredSessions.filter((s) => {
        const t = new Date(s.completed_at || s.started_at).getTime();
        return t >= startMs && t < endMs;
      }).length;

      const weekSessions = viewerSessions.filter((s) => {
        const t = new Date(s.completed_at || s.started_at).getTime();
        return t >= startMs && t < endMs;
      });

      const dwellAvg =
        weekSessions.length > 0
          ? Math.round(
              weekSessions.reduce((sum, s) => sum + s.accumulated_active_sec, 0) /
                weekSessions.length
            )
          : 0;

      data30d.push({
        label: `W${4 - w}`,
        date: `Week ${4 - w}`,
        earned: weekEarned,
        received: weekReceived,
        dwellAvg,
      });
    }

    // Dwell Distribution Segments from completed viewer sessions (or delivered sessions)
    const allRelevantSessions = [...viewerSessions, ...deliveredSessions];
    const totalDwellSessions = allRelevantSessions.length;

    let c15 = 0;
    let c30 = 0;
    let c60 = 0;
    let c120 = 0;
    for (const s of allRelevantSessions) {
      const sec = s.accumulated_active_sec;
      if (sec < 25) c15++;
      else if (sec < 50) c30++;
      else if (sec < 100) c60++;
      else c120++;
    }

    const dwellSegments = [
      {
        name: '30s Standard Stay',
        count: c30,
        share: totalDwellSessions > 0 ? Math.round((c30 / totalDwellSessions) * 100) : 0,
        color: '#0EA5E9',
      },
      {
        name: '60s High Retention',
        count: c60,
        share: totalDwellSessions > 0 ? Math.round((c60 / totalDwellSessions) * 100) : 0,
        color: '#6366F1',
      },
      {
        name: '15s Rapid Visit',
        count: c15,
        share: totalDwellSessions > 0 ? Math.round((c15 / totalDwellSessions) * 100) : 0,
        color: '#F59E0B',
      },
      {
        name: '120s+ Deep Read',
        count: c120,
        share: totalDwellSessions > 0 ? Math.round((c120 / totalDwellSessions) * 100) : 0,
        color: '#10B981',
      },
    ];

    const avgStaySec =
      totalDwellSessions > 0
        ? Math.round(
            allRelevantSessions.reduce((sum, s) => sum + s.accumulated_active_sec, 0) /
              totalDwellSessions
          )
        : 0;

    const completionRate =
      totalStarted > 0 ? Math.round((viewerSessions.length / totalStarted) * 100) : 0;

    return {
      totalActivity,
      totalCreditsEarned,
      totalViewsDelivered,
      avgStaySec,
      completionRate,
      data7d,
      data30d,
      dwellSegments,
    };
  }

  // --- Daily Streak Claim ---
  claimDailyStreak(userId: string): { success: boolean; error?: string; streakDay?: number; reward?: number; newBalance?: number } {
    const profile = this.getProfileById(userId);
    if (!profile) return { success: false, error: 'User profile not found' };

    const now = new Date();
    let streakCount = profile.streak_count || 0;

    if (profile.last_streak_at) {
      const last = new Date(profile.last_streak_at);
      const hoursDiff = (now.getTime() - last.getTime()) / (1000 * 60 * 60);

      if (hoursDiff < 20) {
        return {
          success: false,
          error: `Streak reward already claimed today. Next reward unlocks in ${(20 - hoursDiff).toFixed(1)} hours.`,
        };
      }

      if (hoursDiff > 48) {
        streakCount = 1;
      } else {
        streakCount = (streakCount % 7) + 1;
      }
    } else {
      streakCount = 1;
    }

    const rewardObj = STREAK_REWARDS.find((r) => r.day === streakCount) || STREAK_REWARDS[0];
    const reward = rewardObj.credits;

    const wallet = this.getWallet(userId);
    if (!wallet) return { success: false, error: 'Wallet not found' };

    wallet.coin_balance += reward;
    wallet.updated_at = now.toISOString();

    profile.streak_count = streakCount;
    profile.last_streak_at = now.toISOString();

    this.state.ledger.unshift({
      id: 'led-' + crypto.randomUUID(),
      user_id: userId,
      transaction_type: 'daily_streak',
      amount: reward,
      balance_after: wallet.coin_balance,
      metadata: { streak_day: streakCount },
      created_at: now.toISOString(),
    });

    this.persist();
    return {
      success: true,
      streakDay: streakCount,
      reward,
      newBalance: wallet.coin_balance,
    };
  }

  // --- Campaigns ---
  getCampaigns(
    platform?: PlatformChannel,
    mode?: CampaignMode,
    excludeUserId?: string,
    sortBy?: 'highest_payout' | 'lowest_duration' | 'highest_duration' | 'newest'
  ): Campaign[] {
    const integrations = this.getSiteIntegrations();
    const liquidityEnabled = integrations.platform_liquidity_enabled ?? true;

    return this.state.campaigns
      .filter((c) => {
        if (c.status !== 'active') return false;
        if (platform && c.platform !== platform) return false;
        if (mode && c.mode !== mode) return false;
        if (excludeUserId && c.creator_id === excludeUserId) return false;
        if (c.is_platform_sponsored && !liquidityEnabled) return false;

        if (!c.is_platform_sponsored && c.creator_id !== SEED_CREATOR_ID) {
          const creator = this.getProfileById(c.creator_id);
          if (creator && (creator.is_banned || creator.is_suspended || creator.campaign_approval_status === 'rejected_spam')) {
            return false;
          }
          if (!sanitizeTargetUrl(c.target_url).valid) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'lowest_duration') {
          return a.required_duration_sec - b.required_duration_sec;
        }
        if (sortBy === 'highest_duration') {
          return b.required_duration_sec - a.required_duration_sec;
        }
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        // Default: priority & highest payout first
        const priorityA = (a.priority_score || 0) * 10 + a.cost_per_action;
        const priorityB = (b.priority_score || 0) * 10 + b.cost_per_action;
        if (priorityB !== priorityA) {
          return priorityB - priorityA;
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }

  getPlatformSeedCampaigns(): Campaign[] {
    return this.state.campaigns.filter((c) => c.is_platform_sponsored || c.creator_id === SEED_CREATOR_ID);
  }

  togglePlatformLiquidity(adminId: string, enabled: boolean): SiteIntegrations {
    return this.updateSiteIntegrations(adminId, { platform_liquidity_enabled: enabled });
  }

  addPlatformSeedCampaign(
    adminId: string,
    title: string,
    targetUrl: string,
    durationSec: number,
    costPerAction: number,
    quantity: number,
    mode: CampaignMode = 'credit_paid'
  ): { success: boolean; error?: string; campaign?: Campaign } {
    const admin = this.getProfileById(adminId);
    if (!admin || admin.role !== 'admin') {
      return { success: false, error: 'Unauthorized: Admin role required' };
    }

    const newCampaign: Campaign = {
      id: crypto.randomUUID(),
      creator_id: SEED_CREATOR_ID,
      creator_username: 'trafiloop_official',
      creator_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
      platform: 'website',
      mode,
      action_type: 'view',
      title: title.trim(),
      target_url: targetUrl.trim(),
      required_duration_sec: durationSec,
      target_quantity: quantity,
      completed_quantity: 0,
      cost_per_action: mode === 'credit_paid' ? costPerAction : 0,
      escrow_remaining: mode === 'credit_paid' ? costPerAction * quantity : 0,
      status: 'active',
      is_platform_sponsored: true,
      priority_score: 50,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.campaigns.unshift(newCampaign);
    this.logAdminAction(adminId, 'ADD_PLATFORM_SEED_CAMPAIGN', newCampaign.id, {
      title,
      targetUrl,
      costPerAction,
    });
    this.persist();
    return { success: true, campaign: newCampaign };
  }

  getLiquidityStats() {
    const integrations = this.getSiteIntegrations();
    const seedCampaigns = this.getPlatformSeedCampaigns();
    const memberCampaigns = this.state.campaigns.filter((c) => !c.is_platform_sponsored && c.creator_id !== SEED_CREATOR_ID);

    const activeStarter = seedCampaigns.filter((c) => c.status === 'active');
    const totalStarterEscrow = activeStarter.reduce((acc, c) => acc + (c.escrow_remaining || 0), 0);
    const activeMember = memberCampaigns.filter((c) => c.status === 'active');
    const totalMemberEscrow = activeMember.reduce((acc, c) => acc + (c.escrow_remaining || 0), 0);
    const totalViewsDelivered = this.state.campaigns.reduce((acc, c) => acc + (c.completed_quantity || 0), 0);

    return {
      liquidity_enabled: integrations.platform_liquidity_enabled ?? true,
      total_starter_campaigns: seedCampaigns.length,
      active_starter_campaigns: activeStarter.length,
      total_starter_escrow: totalStarterEscrow,
      total_member_campaigns: memberCampaigns.length,
      active_member_campaigns: activeMember.length,
      total_member_escrow: totalMemberEscrow,
      total_views_delivered: totalViewsDelivered,
    };
  }

  getUserCampaigns(userId: string): Campaign[] {
    return this.state.campaigns
      .filter((c) => c.creator_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getCampaignById(id: string): Campaign | undefined {
    return this.state.campaigns.find((c) => c.id === id);
  }

  createCampaign(
    creatorId: string,
    platform: PlatformChannel,
    mode: CampaignMode,
    actionType: ActionType,
    title: string,
    targetUrl: string,
    requiredDurationSec: number,
    targetQuantity: number,
    costPerAction: number
  ): { success: boolean; error?: string; campaign?: Campaign } {
    const creator = this.getProfileById(creatorId);
    if (!creator) return { success: false, error: 'Creator not found' };

    // Mandatory Email Verification for Campaign Launching
    if (!creator.email_verified) {
      return {
        success: false,
        error: 'Email verification required: Please verify your email address to launch campaigns. Check your inbox for your 6-digit code or 1-click verification link.',
      };
    }

    // Block users whose account email was flagged as spam by admin review
    if (creator.campaign_approval_status === 'rejected_spam') {
      return {
        success: false,
        error:
          creator.campaign_review_note ||
          'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.',
      };
    }

    // Block users whose profile was restricted due to prolonged inactivity policy
    if (creator.profile_policy_blocked) {
      return {
        success: false,
        error:
          creator.profile_policy_block_reason ||
          'Your profile has been restricted due to inactivity under platform policy. Contact info@trafiloop.org to restore publishing privileges.',
      };
    }

    // Block prohibited URL schemes, shorteners, Telegram/messaging bots, self-domain, and spam links
    const urlSafety = sanitizeTargetUrl(targetUrl, {
      allowPlatformHost: creator.role === 'admin' || creatorId === SEED_CREATOR_ID,
    });
    if (!urlSafety.valid || !urlSafety.cleanUrl) {
      return {
        success: false,
        error: urlSafety.error || 'Prohibited target URL. Please submit a clean public website URL.',
      };
    }

    // 1. Domain Blocklist Check: Block opted-out domains immediately
    if (this.isDomainBlocked(urlSafety.cleanUrl)) {
      return {
        success: false,
        error: 'Prohibited Target: This domain has been permanently opted out by its owner and cannot be added to TrafiLoop campaigns.',
      };
    }

    let totalEscrow = 0;
    const wallet = this.getWallet(creatorId);
    if (!wallet) return { success: false, error: 'Wallet not found' };

    if (mode === 'credit_paid') {
      totalEscrow = costPerAction * targetQuantity;
      if (wallet.coin_balance < totalEscrow) {
        return {
          success: false,
          error: `Insufficient coins. Required: ${totalEscrow}, Available: ${wallet.coin_balance}`,
        };
      }

      wallet.coin_balance -= totalEscrow;
      wallet.escrow_balance += totalEscrow;
      wallet.updated_at = new Date().toISOString();
    }

    // First-Time Creator Gate: requires one-time human admin approval before going live
    const requiresFirstTimeReview = !creator.campaign_trusted && creator.role !== 'admin';
    if (requiresFirstTimeReview) {
      creator.campaign_approval_status = 'pending';
      creator.updated_at = new Date().toISOString();
    }

    const newCampaign: Campaign = {
      id: crypto.randomUUID(),
      creator_id: creatorId,
      creator_username: creator.username,
      creator_avatar: creator.avatar_url,
      platform,
      mode,
      action_type: actionType,
      title,
      target_url: targetUrl,
      required_duration_sec: requiredDurationSec,
      target_quantity: targetQuantity,
      completed_quantity: 0,
      cost_per_action: mode === 'credit_paid' ? costPerAction : 0,
      escrow_remaining: totalEscrow,
      status: requiresFirstTimeReview ? 'pending_review' : 'active',
      review_note: requiresFirstTimeReview
        ? 'Pending one-time admin review of your account email before going live.'
        : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.campaigns.unshift(newCampaign);

    if (totalEscrow > 0) {
      this.state.ledger.unshift({
        id: 'led-' + crypto.randomUUID(),
        user_id: creatorId,
        campaign_id: newCampaign.id,
        transaction_type: 'escrow_lock',
        amount: -totalEscrow,
        balance_after: wallet.coin_balance,
        metadata: { campaign_title: title, quantity: targetQuantity },
        created_at: new Date().toISOString(),
      });
    }

    this.persist();
    return { success: true, campaign: newCampaign };
  }

  toggleCampaignStatus(id: string, userId: string): { success: boolean; error?: string; status?: string } {
    const campaign = this.getCampaignById(id);
    if (!campaign) return { success: false, error: 'Campaign not found' };
    if (campaign.creator_id !== userId) return { success: false, error: 'Unauthorized' };
    if (campaign.status === 'pending_review') {
      return {
        success: false,
        error: 'This campaign is under one-time admin review and will activate automatically once approved.',
      };
    }
    if (campaign.status === 'rejected') {
      return {
        success: false,
        error:
          campaign.review_note ||
          'This campaign was rejected during admin review due to a spam email address.',
      };
    }
    if (campaign.status === 'flagged_under_review') {
      return { success: false, error: 'This campaign is flagged under review and cannot be modified' };
    }

    campaign.status = campaign.status === 'active' ? 'paused' : 'active';
    campaign.updated_at = new Date().toISOString();
    this.persist();
    return { success: true, status: campaign.status };
  }

  // --- Exchange Sessions & Sequential Action Machine ---
  getCompletedCampaignIds(viewerId: string): Set<string> {
    const completedIds = new Set<string>();
    for (const s of this.state.sessions) {
      if (s.viewer_id === viewerId && s.status === 'completed' && !s.campaign_id.startsWith('ret_')) {
        completedIds.add(s.campaign_id);
      }
    }
    return completedIds;
  }

  getReciprocalReturnById(returnId: string): ReciprocalReturnVisit | undefined {
    return (this.state.reciprocalReturns || []).find((r) => r.id === returnId);
  }

  getPendingReciprocalReturnsForOwner(ownerId: string): ReciprocalReturnVisit[] {
    return (this.state.reciprocalReturns || [])
      .filter((r) => r.campaign_owner_id === ownerId && r.status === 'pending')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  startReciprocalReturnSession(ownerId: string, returnId: string): {
    success: boolean;
    error?: string;
    session?: ExchangeSession;
    campaign?: Campaign;
  } {
    const owner = this.getProfileById(ownerId);
    if (!owner) return { success: false, error: 'Account not found' };
    const ret = this.getReciprocalReturnById(returnId);
    if (!ret) return { success: false, error: '1:1 return visit request not found' };
    if (ret.campaign_owner_id !== ownerId) return { success: false, error: 'Unauthorized return visit' };
    if (ret.status === 'completed') return { success: false, error: 'You have already completed this 1:1 return visit.' };

    // Abandon any prior open sessions for this viewer
    this.state.sessions.forEach((s) => {
      if (s.viewer_id === ownerId && s.status === 'in_progress') {
        s.status = 'abandoned';
      }
    });

    const now = new Date().toISOString();
    const session: ExchangeSession = {
      id: crypto.randomUUID(),
      viewer_id: ownerId,
      campaign_id: `ret_${ret.id}`,
      platform: 'website',
      session_nonce: crypto.randomBytes(24).toString('hex'),
      started_at: now,
      last_heartbeat_at: now,
      accumulated_active_sec: 0,
      status: 'in_progress',
    };

    const syntheticCampaign: Campaign = {
      id: `ret_${ret.id}`,
      creator_id: ret.watcher_id,
      creator_username: ret.watcher_username,
      platform: 'website',
      mode: 'reciprocal_1to1',
      action_type: 'view',
      title: `1:1 Return Visit — @${ret.watcher_username}'s Site`,
      target_url: ret.submitted_url,
      required_duration_sec: ret.required_duration_sec,
      target_quantity: 1,
      completed_quantity: 0,
      cost_per_action: 0,
      escrow_remaining: 0,
      status: 'active',
      created_at: ret.created_at,
      updated_at: ret.created_at,
    };

    this.state.sessions.push(session);
    this.persist();
    return { success: true, session, campaign: syntheticCampaign };
  }

  getSessionById(sessionId: string): ExchangeSession | undefined {
    return this.state.sessions.find((s) => s.id === sessionId);
  }

  startExchangeSession(viewerId: string, campaignId: string): {
    success: boolean;
    error?: string;
    session?: ExchangeSession;
    campaign?: Campaign;
  } {
    const viewer = this.getProfileById(viewerId);
    if (!viewer) return { success: false, error: 'Viewer not found' };
    if (!viewer.email_verified) return { success: false, error: 'Please verify your email to participate in the exchange' };

    const campaign = this.getCampaignById(campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };
    if (campaign.status !== 'active') return { success: false, error: 'Campaign is not currently active' };
    if (campaign.creator_id === viewerId) return { success: false, error: 'Anti-farm violation: You cannot view your own campaign' };

    // 1. Per-Campaign 24-Hour Cooldown Guard
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const hasRecentCompletedSession = this.state.sessions.some(
      (s) =>
        s.viewer_id === viewerId &&
        s.campaign_id === campaignId &&
        s.status === 'completed' &&
        (s.completed_at || s.started_at) > twentyFourHoursAgo
    );
    if (hasRecentCompletedSession) {
      return {
        success: false,
        error: '24-Hour Campaign Cooldown: You have already completed this campaign within the past 24 hours. Please select another campaign in the queue.',
      };
    }

    // 2. Per-Account Daily View Cap Guard (Max 150 views / 24-hour UTC day)
    const todayStr = new Date().toISOString().split('T')[0];
    if (viewer.last_view_date !== todayStr) {
      viewer.last_view_date = todayStr;
      viewer.daily_views_count = 0;
    }
    if ((viewer.daily_views_count || 0) >= 150) {
      return {
        success: false,
        error: 'Daily Account Limit: You have reached the maximum 150 views allowed per 24-hour cycle. Resets at 00:00 UTC.',
      };
    }

    // Enforce Single Active Viewing Session Lock: abandon any prior active session
    this.state.sessions.forEach((s) => {
      if (s.viewer_id === viewerId && s.status === 'in_progress') {
        s.status = 'abandoned';
      }
    });

    const sessionNonce = crypto.randomBytes(24).toString('hex');
    const newSession: ExchangeSession = {
      id: crypto.randomUUID(),
      viewer_id: viewerId,
      campaign_id: campaignId,
      platform: campaign.platform,
      session_nonce: sessionNonce,
      started_at: new Date().toISOString(),
      last_heartbeat_at: new Date().toISOString(),
      accumulated_active_sec: 0,
      status: 'in_progress',
    };

    this.state.sessions.push(newSession);
    this.persist();
    return { success: true, session: newSession, campaign };
  }

  heartbeatSession(
    sessionId: string,
    viewerId: string,
    elapsedDelta: number
  ): { success: boolean; error?: string; accumulatedSec?: number; watchUnlocked?: boolean; status?: string } {
    const session = this.state.sessions.find((s) => s.id === sessionId && s.viewer_id === viewerId);
    if (!session) return { success: false, error: 'Active session not found' };
    if (session.status !== 'in_progress' && session.status !== 'watch_verified') {
      return { success: false, error: 'Session is no longer in progress' };
    }

    let requiredSec: number | null = null;
    if (session.campaign_id.startsWith('ret_')) {
      const ret = this.getReciprocalReturnById(session.campaign_id.slice(4));
      if (!ret) return { success: false, error: '1:1 return visit not found' };
      requiredSec = ret.required_duration_sec;
    } else {
      const campaign = this.getCampaignById(session.campaign_id);
      if (!campaign) return { success: false, error: 'Campaign not found' };
      requiredSec = campaign.required_duration_sec;
    }

    const delta = Math.min(Math.max(1, Math.round(elapsedDelta)), 10); // Prevent spoofing while allowing catch-up flush
    session.accumulated_active_sec += delta;
    session.last_heartbeat_at = new Date().toISOString();

    const isUnlocked = session.accumulated_active_sec >= requiredSec;
    if (isUnlocked && !session.watch_unlocked_at) {
      session.watch_unlocked_at = new Date().toISOString();
      session.status = 'watch_verified';
    }

    this.persist();
    return {
      success: true,
      accumulatedSec: session.accumulated_active_sec,
      watchUnlocked: isUnlocked,
      status: session.status,
    };
  }

  completeExchangeSession(
    sessionId: string,
    viewerId: string,
    sessionNonce: string
  ): {
    success: boolean;
    error?: string;
    payout?: number;
    newBalance?: number;
    mode?: CampaignMode;
    isReturnVisitCompleted?: boolean;
    campaignsResumed?: boolean;
    completedCampaign?: Campaign;
    completedCampaignOwner?: Profile;
  } {
    // 1. Atomic Mutex Concurrency Protection (Prevents Double-Click / Race Condition Duplication)
    if (completingSessions.has(sessionId)) {
      return { success: false, error: 'Atomic Lock Violation: Session completion is already being processed.' };
    }
    completingSessions.add(sessionId);

    try {
      const session = this.state.sessions.find((s) => s.id === sessionId && s.viewer_id === viewerId);
      if (!session) return { success: false, error: 'Session not found' };
      if (session.session_nonce !== sessionNonce) return { success: false, error: 'Invalid session cryptographic nonce' };
      if (session.status === 'completed') return { success: false, error: 'Session has already been completed' };
      if (session.status !== 'in_progress' && session.status !== 'watch_verified') {
        return { success: false, error: `Invalid session state: Cannot complete session in '${session.status}' state.` };
      }

      // Handle 1:1 Return Visit completion flow
      if (session.campaign_id.startsWith('ret_')) {
        const ret = this.getReciprocalReturnById(session.campaign_id.slice(4));
        if (!ret) return { success: false, error: '1:1 return visit not found' };

        const elapsedWall = (Date.now() - new Date(session.started_at).getTime()) / 1000;
        if (elapsedWall < ret.required_duration_sec - 1) {
          return {
            success: false,
            error: `Anti-Cheat Violation: Return visit completed too fast (${Math.round(elapsedWall)}s / ${ret.required_duration_sec}s).`,
          };
        }
        if (session.accumulated_active_sec < ret.required_duration_sec) {
          return {
            success: false,
            error: `Dwell-time requirement not met: ${session.accumulated_active_sec}s / ${ret.required_duration_sec}s.`,
          };
        }

        const now = new Date().toISOString();
        session.status = 'completed';
        session.completed_at = now;
        ret.status = 'completed';
        ret.completed_at = now;

        const viewerWallet = this.getWallet(viewerId);
        const owner = this.getProfileById(viewerId);
        this.addNotification(ret.watcher_id, {
          title: '1:1 Return Visit Completed!',
          message: `@${owner?.username || 'A publisher'} completed a verified ${ret.required_duration_sec}s visit to your submitted site (${ret.submitted_url}).`,
          type: 'success',
          link: '/app/views-for-views',
        });

        // Auto-resume owner's paused 1:1 campaigns once pending return queue drops below 3
        const remainingPending = this.getPendingReciprocalReturnsForOwner(ret.campaign_owner_id);
        let campaignsResumed = false;
        if (remainingPending.length < 3) {
          this.state.campaigns.forEach((c) => {
            if (
              c.creator_id === ret.campaign_owner_id &&
              c.mode === 'reciprocal_1to1' &&
              c.status === 'paused' &&
              c.auto_paused_reason?.startsWith('Paused: 3 members watched')
            ) {
              c.status = 'active';
              c.auto_paused_reason = undefined;
              c.updated_at = now;
              campaignsResumed = true;
            }
          });
          if (campaignsResumed) {
            this.addNotification(ret.campaign_owner_id, {
              title: '1:1 Campaign Back Live!',
              message: 'Thank you for completing your return visits. Your 1:1 reciprocal campaign delivery has automatically resumed!',
              type: 'success',
              link: '/app/campaigns',
            });
          }
        }

        this.persist();
        return {
          success: true,
          payout: 0,
          newBalance: viewerWallet?.coin_balance || 0,
          mode: 'reciprocal_1to1',
          isReturnVisitCompleted: true,
          campaignsResumed,
        };
      }

      const campaign = this.getCampaignById(session.campaign_id);
      if (!campaign) return { success: false, error: 'Campaign not found' };

      // Server-Side Anti-Cheat: Validate both wall-clock elapsed time AND accumulated active seconds
      const elapsedWallClockSec = (Date.now() - new Date(session.started_at).getTime()) / 1000;
      if (elapsedWallClockSec < campaign.required_duration_sec - 1) {
        return {
          success: false,
          error: `Anti-Cheat Violation: Session completed too fast (${Math.round(elapsedWallClockSec)}s elapsed of ${campaign.required_duration_sec}s required).`,
        };
      }

      if (session.accumulated_active_sec < campaign.required_duration_sec) {
        return {
          success: false,
          error: `Dwell-time requirement not met: ${session.accumulated_active_sec}s accumulated of ${campaign.required_duration_sec}s required.`,
        };
      }

      const viewerWallet = this.getWallet(viewerId);
      if (!viewerWallet) return { success: false, error: 'Viewer wallet not found' };

      const now = new Date().toISOString();
      let campaignJustCompleted = false;

      // Atomically mark session as completed to freeze state
      session.status = 'completed';
      session.completed_at = now;

      // Credit-Paid Mode: Transfer escrow atomically
      if (campaign.mode === 'credit_paid') {
        const creatorWallet = this.getWallet(campaign.creator_id);
        if (creatorWallet) {
          creatorWallet.escrow_balance = Math.max(0, creatorWallet.escrow_balance - campaign.cost_per_action);
          creatorWallet.updated_at = now;
        }

        viewerWallet.coin_balance += campaign.cost_per_action;
        viewerWallet.updated_at = now;

        campaign.escrow_remaining = Math.max(0, campaign.escrow_remaining - campaign.cost_per_action);
        campaign.completed_quantity += 1;

        if (campaign.completed_quantity >= campaign.target_quantity) {
          campaign.status = 'completed';
          campaignJustCompleted = true;
        } else if (campaign.escrow_remaining < campaign.cost_per_action) {
          // Auto-Pause trigger when remaining escrow is below single view cost
          campaign.status = 'paused';
          campaign.auto_paused_reason = 'Escrow exhausted: Remaining credits less than cost per view';
          this.addNotification(campaign.creator_id, {
            title: 'Campaign Auto-Paused: Escrow Depleted',
            message: `Your campaign "${campaign.title}" was automatically paused because escrow credits were depleted. Add credits to relaunch.`,
            type: 'warning',
            link: '/app/campaigns',
          });
        }
        campaign.updated_at = now;

        // Ledger for viewer
        this.state.ledger.unshift({
          id: 'led-' + crypto.randomUUID(),
          user_id: viewerId,
          campaign_id: campaign.id,
          session_id: session.id,
          transaction_type: 'earn',
          amount: campaign.cost_per_action,
          balance_after: viewerWallet.coin_balance,
          metadata: { platform: campaign.platform, duration: session.accumulated_active_sec },
          created_at: now,
        });

        // Ledger for creator
        if (creatorWallet) {
          this.state.ledger.unshift({
            id: 'led-' + crypto.randomUUID(),
            user_id: campaign.creator_id,
            campaign_id: campaign.id,
            session_id: session.id,
            transaction_type: 'spend',
            amount: -campaign.cost_per_action,
            balance_after: creatorWallet.coin_balance,
            metadata: { viewer_id: viewerId },
            created_at: now,
          });
        }
      } else {
        // 1:1 Reciprocal Mode
        campaign.completed_quantity += 1;
        if (campaign.completed_quantity >= campaign.target_quantity) {
          campaign.status = 'completed';
          campaignJustCompleted = true;
        }
        campaign.updated_at = now;
      }

      // Update Viewer's Daily View Count
      const viewer = this.getProfileById(viewerId);
      if (viewer) {
        const todayStr = now.split('T')[0];
        if (viewer.last_view_date !== todayStr) {
          viewer.last_view_date = todayStr;
          viewer.daily_views_count = 1;
        } else {
          viewer.daily_views_count = (viewer.daily_views_count || 0) + 1;
        }
        viewer.updated_at = now;
      }

      // Two-Stage Referral Check (Enforce Anti-Self-Referral Gate)
      const referral = this.state.referrals.find((r) => r.referred_user_id === viewerId);
      if (referral && referral.status === 'in_progress' && !referral.is_self_referral_flagged) {
        referral.verified_views_completed += 1;
        if (referral.verified_views_completed >= APP_CONFIG.referralRequiredViews) {
          referral.status = 'rewarded';
          referral.rewarded_at = now;

          // Reward Referrer
          const referrerWallet = this.getWallet(referral.referrer_id);
          if (referrerWallet) {
            referrerWallet.coin_balance += APP_CONFIG.referralBonusInviter;
            referrerWallet.updated_at = now;
            this.state.ledger.unshift({
              id: 'led-' + crypto.randomUUID(),
              user_id: referral.referrer_id,
              transaction_type: 'referral_reward',
              amount: APP_CONFIG.referralBonusInviter,
              balance_after: referrerWallet.coin_balance,
              metadata: { referred_user_id: viewerId },
              created_at: now,
            });
          }

          // Reward Referred User
          viewerWallet.coin_balance += APP_CONFIG.referralBonusInvitee;
          this.state.ledger.unshift({
            id: 'led-' + crypto.randomUUID(),
            user_id: viewerId,
            transaction_type: 'referral_reward',
            amount: APP_CONFIG.referralBonusInvitee,
            balance_after: viewerWallet.coin_balance,
            metadata: { note: 'Completed 5 verified views referral milestone' },
            created_at: now,
          });
        }
      }

      this.persist();
      const completedOwner = campaignJustCompleted ? this.getProfileById(campaign.creator_id) : undefined;
      return {
        success: true,
        payout: campaign.mode === 'credit_paid' ? campaign.cost_per_action : 0,
        newBalance: viewerWallet.coin_balance,
        mode: campaign.mode,
        completedCampaign: campaignJustCompleted ? campaign : undefined,
        completedCampaignOwner: completedOwner,
      };
    } finally {
      completingSessions.delete(sessionId);
    }
  }

  submitReciprocalReturnUrl(
    viewerId: string,
    campaignId: string,
    sessionId: string,
    rawUrl: string
  ): {
    success: boolean;
    error?: string;
    returnVisit?: ReciprocalReturnVisit;
    autoPausedOwner?: boolean;
    pauseEmailPayload?: {
      owner: Profile;
      campaignTitle: string;
      pendingUrls: string[];
    };
  } {
    const viewer = this.getProfileById(viewerId);
    if (!viewer) return { success: false, error: 'Viewer not found' };

    const campaign = this.getCampaignById(campaignId);
    if (!campaign || campaign.mode !== 'reciprocal_1to1') {
      return { success: false, error: '1:1 reciprocal campaign not found' };
    }

    const session = this.state.sessions.find(
      (s) => s.id === sessionId && s.viewer_id === viewerId && s.campaign_id === campaignId
    );
    if (!session || session.status !== 'completed') {
      return { success: false, error: 'Please complete the required dwell verification first.' };
    }

    const urlCheck = sanitizeTargetUrl(rawUrl, {
      allowPlatformHost: viewer.role === 'admin',
    });
    if (!urlCheck.valid || !urlCheck.cleanUrl) {
      return { success: false, error: urlCheck.error || 'Please enter a valid public website URL.' };
    }
    const cleanUrl = urlCheck.cleanUrl;

    // Strictly verify URL matches viewer's registered or verified website domain(s)
    if (viewer.role !== 'admin') {
      const verifiedDomains = this.getVerifiedAssets(viewerId)
        .filter((a) => a.asset_type === 'website' && a.status === 'verified')
        .map((a) => a.identifier);
      const allowedDomains = [
        ...(viewer.website_domain ? [viewer.website_domain] : []),
        ...verifiedDomains,
      ];
      const domainCheck = isUrlAllowedForRegisteredWebsite(cleanUrl, allowedDomains);
      if (!domainCheck.allowed) {
        return {
          success: false,
          error:
            domainCheck.error ||
            'URL must belong to your registered website. Off-domain or unregistered links are not allowed.',
        };
      }
    }

    if (!Array.isArray(this.state.reciprocalReturns)) {
      this.state.reciprocalReturns = [];
    }

    const duplicate = this.state.reciprocalReturns.find(
      (r) => r.campaign_id === campaignId && r.watcher_id === viewerId && r.status === 'pending'
    );
    if (duplicate) {
      return {
        success: true,
        returnVisit: duplicate,
      };
    }

    const now = new Date().toISOString();
    const entry: ReciprocalReturnVisit = {
      id: `ret-${crypto.randomUUID()}`,
      campaign_id: campaign.id,
      campaign_title: campaign.title,
      campaign_owner_id: campaign.creator_id,
      watcher_id: viewer.id,
      watcher_username: viewer.username,
      submitted_url: cleanUrl,
      required_duration_sec: campaign.required_duration_sec,
      status: 'pending',
      created_at: now,
    };

    this.state.reciprocalReturns.unshift(entry);

    // Notify 1:1 campaign owner with watcher's submitted URL
    this.addNotification(campaign.creator_id, {
      title: '1:1 Visitor Submitted Their Website!',
      message: `@${viewer.username} completed your 1:1 campaign "${campaign.title}" and submitted ${cleanUrl}. View their site to keep your 1:1 loop active.`,
      type: 'info',
      link: '/app/views-for-views',
    });

    // Enforce 3-unreturned-watch auto-pause rule (skip seed creator & sole admin)
    const owner = this.getProfileById(campaign.creator_id);
    const pendingForOwner = this.getPendingReciprocalReturnsForOwner(campaign.creator_id);
    let autoPausedOwner = false;
    let pauseEmailPayload:
      | { owner: Profile; campaignTitle: string; pendingUrls: string[] }
      | undefined;

    if (
      owner &&
      owner.id !== SEED_CREATOR_ID &&
      owner.role !== 'admin' &&
      pendingForOwner.length >= 3
    ) {
      let alreadyNotifiedThisBatch = pendingForOwner.some((p) => p.pause_email_sent);
      this.state.campaigns.forEach((c) => {
        if (
          c.creator_id === owner.id &&
          c.mode === 'reciprocal_1to1' &&
          c.status === 'active'
        ) {
          c.status = 'paused';
          c.auto_paused_reason =
            'Paused: 3 members watched your 1:1 campaign. Please view their submitted websites so your campaign resumes automatically.';
          c.updated_at = now;
          autoPausedOwner = true;
        }
      });

      if (!alreadyNotifiedThisBatch) {
        entry.pause_email_sent = true;
        this.addNotification(owner.id, {
          title: '1:1 Campaign Paused — View 3 Submitted Sites',
          message: `3 members watched your 1:1 campaign "${campaign.title}" and posted their sites. View those sites now so your campaign comes back live automatically.`,
          type: 'warning',
          link: '/app/views-for-views',
        });
        pauseEmailPayload = {
          owner,
          campaignTitle: campaign.title,
          pendingUrls: pendingForOwner.map((p) => p.submitted_url),
        };
      }
    }

    this.persist();
    return {
      success: true,
      returnVisit: entry,
      autoPausedOwner,
      pauseEmailPayload,
    };
  }

  // --- Social Accounts ---
  getSocialAccounts(userId: string): SocialAccount[] {
    return this.state.socialAccounts.filter((s) => s.user_id === userId);
  }

  connectSocialAccount(
    userId: string,
    platform: 'youtube' | 'instagram' | 'tiktok',
    handle: string
  ): { success: boolean; account?: SocialAccount } {
    let account = this.state.socialAccounts.find((s) => s.user_id === userId && s.platform === platform);
    const sanitizedHandle = handle.startsWith('@') ? handle : '@' + handle;

    if (account) {
      account.handle = sanitizedHandle;
      account.is_connected = true;
      account.verified_at = new Date().toISOString();
    } else {
      account = {
        id: 'soc-' + crypto.randomUUID(),
        user_id: userId,
        platform,
        platform_user_id: 'usr_' + crypto.randomBytes(6).toString('hex'),
        handle: sanitizedHandle,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${sanitizedHandle}`,
        is_connected: true,
        verified_at: new Date().toISOString(),
      };
      this.state.socialAccounts.push(account);
    }

    this.persist();
    return { success: true, account };
  }

  disconnectSocialAccount(userId: string, platform: 'youtube' | 'instagram' | 'tiktok'): boolean {
    const idx = this.state.socialAccounts.findIndex((s) => s.user_id === userId && s.platform === platform);
    if (idx !== -1) {
      this.state.socialAccounts.splice(idx, 1);
      this.persist();
      return true;
    }
    return false;
  }

  // --- Referrals ---
  getReferrals(userId: string): Referral[] {
    return this.state.referrals.filter((r) => r.referrer_id === userId);
  }

  createReferral(referrerId: string, referredUserId: string, referredUsername: string): Referral {
    const referrer = this.getProfileById(referrerId);
    const referee = this.getProfileById(referredUserId);

    let isFlagged = false;
    let flagReason: string | undefined;

    // Self-Referral & Multi-Account Protection (IP Hash & Device Fingerprint Matching)
    if (referrer && referee) {
      if (referrer.ip_hash && referee.ip_hash && referrer.ip_hash === referee.ip_hash) {
        isFlagged = true;
        flagReason = 'Self-referral rejected: Shared IP/network address detected with referrer.';
      } else if (referrer.device_hash && referee.device_hash && referrer.device_hash === referee.device_hash) {
        isFlagged = true;
        flagReason = 'Self-referral rejected: Shared device/browser hardware fingerprint detected with referrer.';
      }
    }

    const referral: Referral = {
      id: crypto.randomUUID(),
      referrer_id: referrerId,
      referred_user_id: referredUserId,
      referred_username: referredUsername,
      verified_views_completed: 0,
      status: isFlagged ? 'rejected' : 'in_progress',
      reward_amount: APP_CONFIG.referralBonusInviter,
      is_self_referral_flagged: isFlagged,
      flag_reason: flagReason,
      created_at: new Date().toISOString(),
    };
    this.state.referrals.push(referral);
    this.persist();
    return referral;
  }

  // --- Fraud Reports & Auto-Flag Circuit Breaker ---
  reportFraud(
    reporterId: string,
    campaignId: string,
    reason: FraudReasonCategory,
    description: string,
    evidence?: Record<string, unknown>
  ): { success: boolean; error?: string; autoFlagged?: boolean; reportCount?: number } {
    const campaign = this.getCampaignById(campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };

    const existing = this.state.fraudReports.find(
      (r) => r.reporter_id === reporterId && r.reported_campaign_id === campaignId
    );
    if (existing) return { success: false, error: 'You have already reported this campaign' };

    const newReport: FraudReport = {
      id: crypto.randomUUID(),
      reporter_id: reporterId,
      reported_campaign_id: campaignId,
      reported_campaign_title: campaign.title,
      reported_user_id: campaign.creator_id,
      reason_category: reason,
      description,
      evidence_metadata: evidence,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    this.state.fraudReports.push(newReport);

    // Auto-Flag Circuit Breaker: 3+ distinct reports within 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const reportsInHour = this.state.fraudReports.filter(
      (r) => r.reported_campaign_id === campaignId && r.created_at >= oneHourAgo
    ).length;

    let autoFlagged = false;
    if (reportsInHour >= 3) {
      campaign.status = 'flagged_under_review';
      campaign.quarantine_reason = 'Dead-Link / Auto-Quarantine: 3+ reports received within 1 hour';
      campaign.last_quarantined_at = new Date().toISOString();
      campaign.updated_at = new Date().toISOString();
      autoFlagged = true;
      this.addNotification(campaign.creator_id, {
        title: 'Campaign Quarantined for Review',
        message: `Your campaign "${campaign.title}" received multiple community reports and has been automatically quarantined for safety.`,
        type: 'alert',
        link: '/app/campaigns',
      });
    }

    this.persist();
    return { success: true, autoFlagged, reportCount: reportsInHour };
  }

  getFraudReports(): FraudReport[] {
    return [...this.state.fraudReports].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  resolveFraudReport(
    reportId: string,
    adminId: string,
    action: 'verified_scam' | 'dismissed'
  ): { success: boolean; error?: string } {
    const report = this.state.fraudReports.find((r) => r.id === reportId);
    if (!report) return { success: false, error: 'Report not found' };

    report.status = action;
    report.resolved_by = adminId;

    const campaign = this.getCampaignById(report.reported_campaign_id);
    if (campaign && action === 'verified_scam') {
      campaign.status = 'completed'; // Terminated

      // Confiscate/refund escrow to protect economy
      if (campaign.creator_id) {
        const creator = this.getProfileById(campaign.creator_id);
        if (creator) {
          creator.trust_score = Math.max(0, creator.trust_score - 25);
        }
      }
    }

    this.logAdminAction(adminId, `RESOLVE_FRAUD_${action.toUpperCase()}`, report.reported_campaign_id, {
      report_id: reportId,
      reason: report.reason_category,
    });

    this.persist();
    return { success: true };
  }

  // --- Site Integrations (GSC & AdSense) ---
  getSiteIntegrations(): SiteIntegrations {
    return { ...this.state.siteIntegrations };
  }

  updateSiteIntegrations(adminId: string, updates: Partial<SiteIntegrations>): SiteIntegrations {
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.google_site_verification_tag !== undefined) {
      sanitizedUpdates.google_site_verification_tag = cleanGscToken(sanitizedUpdates.google_site_verification_tag);
    }

    this.state.siteIntegrations = {
      ...this.state.siteIntegrations,
      ...sanitizedUpdates,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    };

    this.logAdminAction(adminId, 'UPDATE_SITE_INTEGRATIONS', 'site_integrations', sanitizedUpdates);
    this.persist();
    return { ...this.state.siteIntegrations };
  }

  // --- Admin Audit Logs & Analytics ---
  logAdminAction(adminId: string, action: string, targetId: string, details: Record<string, unknown>) {
    const admin = this.getProfileById(adminId);
    this.state.auditLogs.unshift({
      id: crypto.randomUUID(),
      admin_id: adminId,
      admin_username: admin?.username || 'admin',
      action,
      target_id: targetId,
      details,
      created_at: new Date().toISOString(),
    });
    this.persist();
  }

  getAdminAuditLogs(): AdminAuditLog[] {
    return [...this.state.auditLogs].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  getAllUsers(): Profile[] {
    return [...this.state.profiles];
  }

  setUserSuspension(adminId: string, userId: string, isSuspended: boolean): boolean {
    const user = this.getProfileById(userId);
    if (!user) return false;
    user.is_suspended = isSuspended;
    this.logAdminAction(adminId, isSuspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER', userId, {
      username: user.username,
    });
    this.persist();
    return true;
  }

  touchUserActive(userId: string) {
    const user = this.getProfileById(userId);
    if (user) {
      user.last_active_at = new Date().toISOString();
      this.persist();
    }
  }

  touchUserLogin(userId: string) {
    const user = this.getProfileById(userId);
    if (!user) return;
    const now = new Date().toISOString();
    user.last_login_at = now;
    user.last_active_at = now;
    user.updated_at = now;

    if (Array.isArray(this.state.engagementEmails)) {
      this.state.engagementEmails.forEach((log) => {
        if (log.user_id === userId && log.email_type === 'inactive_marketing') {
          log.user_returned_after_email = true;
        }
      });
    }

    if (!user.profile_policy_blocked) {
      user.inactivity_email_sent_at = null;
      user.inactivity_email_template = null;
      user.inactivity_warning_deadline_at = null;
    }

    this.persist();
  }

  recordEngagementEmailLog(entry: Omit<EngagementEmailLog, 'id'>): EngagementEmailLog {
    if (!Array.isArray(this.state.engagementEmails)) {
      this.state.engagementEmails = [];
    }
    const log: EngagementEmailLog = {
      id: `em-${crypto.randomUUID()}`,
      ...entry,
    };
    this.state.engagementEmails.unshift(log);
    if (this.state.engagementEmails.length > 500) {
      this.state.engagementEmails = this.state.engagementEmails.slice(0, 500);
    }
    this.persist();
    return log;
  }

  getEngagementEmailLogs(limit = 100): EngagementEmailLog[] {
    return [...(this.state.engagementEmails || [])]
      .sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime())
      .slice(0, limit);
  }

  shouldRunInactivitySweep(minIntervalMinutes = 60): boolean {
    if (!this.state.lastInactivitySweepAt) return true;
    const diff = Date.now() - new Date(this.state.lastInactivitySweepAt).getTime();
    return diff >= minIntervalMinutes * 60 * 1000;
  }

  markInactivitySweepRan() {
    this.state.lastInactivitySweepAt = new Date().toISOString();
    this.persist();
  }

  getInactivityAutomationCandidates(nowMs = Date.now()): {
    marketingCandidates: Profile[];
    policyBlockCandidates: Profile[];
  } {
    const fiveDaysMs = 5 * 24 * 60 * 60 * 1000;
    const marketingCandidates: Profile[] = [];
    const policyBlockCandidates: Profile[] = [];

    for (const p of this.state.profiles) {
      if (
        p.role === 'admin' ||
        p.id === SEED_CREATOR_ID ||
        p.is_banned ||
        p.is_suspended ||
        !p.email
      ) {
        continue;
      }

      const lastActivityMs = new Date(
        p.last_login_at || p.last_active_at || p.created_at
      ).getTime();

      if (
        !p.profile_policy_blocked &&
        !p.inactivity_email_sent_at &&
        nowMs - lastActivityMs >= fiveDaysMs
      ) {
        marketingCandidates.push(p);
        continue;
      }

      if (
        !p.profile_policy_blocked &&
        p.inactivity_email_sent_at &&
        p.inactivity_warning_deadline_at &&
        nowMs >= new Date(p.inactivity_warning_deadline_at).getTime()
      ) {
        const loggedInSinceReminder =
          p.last_login_at &&
          new Date(p.last_login_at).getTime() >
            new Date(p.inactivity_email_sent_at).getTime();
        if (!loggedInSinceReminder) {
          policyBlockCandidates.push(p);
        }
      }
    }

    return { marketingCandidates, policyBlockCandidates };
  }

  markInactivityMarketingSent(
    userId: string,
    templateName: string,
    subject: string,
    mocked?: boolean,
    customDeadlineMs?: number
  ): EngagementEmailLog | null {
    const user = this.getProfileById(userId);
    if (!user) return null;

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    // Random follow-up frame between 48h and 96h before profile policy restriction triggers
    const randomHours = 48 + Math.floor(Math.random() * 49);
    const deadlineIso = new Date(
      customDeadlineMs ?? nowMs + randomHours * 60 * 60 * 1000
    ).toISOString();

    user.inactivity_email_sent_at = nowIso;
    user.inactivity_email_template = templateName;
    user.inactivity_warning_deadline_at = deadlineIso;
    user.updated_at = nowIso;

    return this.recordEngagementEmailLog({
      user_id: user.id,
      username: user.username,
      display_name: user.display_name || user.username,
      email: user.email,
      email_type: 'inactive_marketing',
      template_name: templateName,
      subject,
      mocked,
      sent_at: nowIso,
      deadline_at: deadlineIso,
      user_returned_after_email: false,
    });
  }

  applyInactivityPolicyBlock(
    userId: string,
    subject: string,
    mocked?: boolean,
    reason = 'Account profile restricted due to prolonged inactivity after automated re-engagement notices (Platform Policy).'
  ): EngagementEmailLog | null {
    const user = this.getProfileById(userId);
    if (!user) return null;

    const nowIso = new Date().toISOString();
    user.profile_policy_blocked = true;
    user.profile_policy_blocked_at = nowIso;
    user.profile_policy_block_reason = reason;
    user.updated_at = nowIso;

    // Pause active campaigns while still allowing login
    this.state.campaigns.forEach((c) => {
      if (c.creator_id === user.id && c.status === 'active') {
        c.status = 'paused';
        c.auto_paused_reason = reason;
        c.updated_at = nowIso;
      }
    });

    this.addNotification(user.id, {
      title: 'Profile Restricted — Inactivity Policy Notice',
      message: `${reason} You can still log in anytime to view your dashboard.`,
      type: 'alert',
      link: '/app/campaigns',
    });

    this.logAdminAction(ADMIN_ID, 'INACTIVITY_POLICY_BLOCK_PROFILE', user.id, {
      username: user.username,
      email: user.email,
      reason,
    });

    return this.recordEngagementEmailLog({
      user_id: user.id,
      username: user.username,
      display_name: user.display_name || user.username,
      email: user.email,
      email_type: 'inactivity_policy_block',
      template_name: 'inactivity_policy_block',
      subject,
      mocked,
      sent_at: nowIso,
      deadline_at: null,
      user_returned_after_email: false,
    });
  }

  restorePolicyBlockedProfile(adminId: string, userId: string): boolean {
    const admin = this.getProfileById(adminId);
    if (!admin || admin.role !== 'admin') return false;
    const user = this.getProfileById(userId);
    if (!user) return false;

    const nowIso = new Date().toISOString();
    user.profile_policy_blocked = false;
    user.profile_policy_blocked_at = null;
    user.profile_policy_block_reason = null;
    user.inactivity_email_sent_at = null;
    user.inactivity_email_template = null;
    user.inactivity_warning_deadline_at = null;
    user.updated_at = nowIso;

    this.addNotification(user.id, {
      title: 'Profile Publishing Restored',
      message: 'Your TrafiLoop profile restriction has been lifted by administration.',
      type: 'success',
      link: '/app/campaigns',
    });

    this.logAdminAction(adminId, 'RESTORE_POLICY_BLOCKED_PROFILE', user.id, {
      username: user.username,
    });
    this.persist();
    return true;
  }

  isEmailOrIpBanned(email: string, ipHash?: string): { banned: boolean; reason?: string } {
    const lowerEmail = email.toLowerCase().trim();
    const canon = normalizeEmail(email).canonicalEmail;

    // Check banned emails list
    const bannedEmails = this.state.bannedEmails || [];
    if (bannedEmails.includes(lowerEmail) || bannedEmails.includes(canon)) {
      return { banned: true, reason: 'This email address has been permanently banned from TrafiLoop.' };
    }

    // Check banned IPs list
    if (ipHash) {
      const bannedIps = this.state.bannedIps || [];
      if (bannedIps.includes(ipHash)) {
        return { banned: true, reason: 'This IP or device network has been banned due to security violations.' };
      }
    }

    // Check if existing profile marked as is_banned
    const existing = this.getProfileByCanonicalEmail(canon) || this.getProfileByEmail(lowerEmail);
    if (existing && existing.is_banned) {
      return { banned: true, reason: existing.ban_reason || 'This account has been permanently suspended.' };
    }

    return { banned: false };
  }

  banUser(adminId: string, targetUserId: string, reason: string): { success: boolean; error?: string } {
    const user = this.getProfileById(targetUserId);
    if (!user) return { success: false, error: 'User not found' };
    if (user.role === 'admin') return { success: false, error: 'Cannot ban an administrator' };

    user.is_suspended = true;
    user.is_banned = true;
    user.ban_reason = reason.trim() || 'Violating platform exchange policies';
    user.banned_at = new Date().toISOString();
    user.appeal_status = 'none';

    if (!this.state.bannedEmails) this.state.bannedEmails = [];
    if (!this.state.bannedEmails.includes(user.email.toLowerCase())) {
      this.state.bannedEmails.push(user.email.toLowerCase());
    }
    if (user.canonical_email && !this.state.bannedEmails.includes(user.canonical_email.toLowerCase())) {
      this.state.bannedEmails.push(user.canonical_email.toLowerCase());
    }
    if (user.ip_hash) {
      if (!this.state.bannedIps) this.state.bannedIps = [];
      if (!this.state.bannedIps.includes(user.ip_hash)) {
        this.state.bannedIps.push(user.ip_hash);
      }
    }

    // Auto-pause all campaigns by this banned user
    this.state.campaigns.forEach((c) => {
      if (c.creator_id === targetUserId && c.status === 'active') {
        c.status = 'paused';
        c.auto_paused_reason = 'Creator account permanently banned by security administration';
      }
    });

    this.logAdminAction(adminId, 'BAN_USER_PERMANENT', targetUserId, {
      username: user.username,
      email: user.email,
      reason,
    });
    this.persist();
    return { success: true };
  }

  unbanUser(adminId: string, targetUserId: string): { success: boolean; error?: string } {
    const user = this.getProfileById(targetUserId);
    if (!user) return { success: false, error: 'User not found' };

    user.is_suspended = false;
    user.is_banned = false;
    user.ban_reason = null;
    user.appeal_status = 'approved';

    if (this.state.bannedEmails) {
      this.state.bannedEmails = this.state.bannedEmails.filter(
        (e) => e !== user.email.toLowerCase() && e !== user.canonical_email?.toLowerCase()
      );
    }
    if (user.ip_hash && this.state.bannedIps) {
      this.state.bannedIps = this.state.bannedIps.filter((ip) => ip !== user.ip_hash);
    }

    this.logAdminAction(adminId, 'UNBAN_USER', targetUserId, {
      username: user.username,
      email: user.email,
    });
    this.persist();
    return { success: true };
  }

  deleteUser(adminId: string, targetUserId: string): { success: boolean; error?: string } {
    const user = this.getProfileById(targetUserId);
    if (!user) return { success: false, error: 'User not found' };
    if (user.role === 'admin') return { success: false, error: 'Cannot delete an administrator' };

    // When admin deletes a user, they are intentionally NOT placed on the permanent ban list.
    // This allows the user to register again if desired.
    this.state.profiles = this.state.profiles.filter((p) => p.id !== targetUserId);
    this.state.wallets = this.state.wallets.filter((w) => w.user_id !== targetUserId);
    this.state.campaigns = this.state.campaigns.filter((c) => c.creator_id !== targetUserId);
    this.state.sessions = this.state.sessions.filter((s) => s.viewer_id !== targetUserId);
    this.state.notifications = this.state.notifications.filter((n) => n.user_id !== targetUserId);

    this.logAdminAction(adminId, 'DELETE_USER', targetUserId, {
      deleted_username: user.username,
      deleted_email: user.email,
    });
    this.persist();

    // Cascade deletion to Hostinger MySQL if enabled
    if (isMySQLEnabled()) {
      deleteUserFromMySQL(targetUserId).catch((err) => console.warn('[MySQL Delete Error]', err));
    }

    return { success: true };
  }

  sendAdminMessageToUser(
    adminId: string,
    targetUserId: string,
    subject: string,
    messageBody: string,
    msgType: 'info' | 'warning' | 'alert' = 'info'
  ): { success: boolean; error?: string } {
    const user = this.getProfileById(targetUserId);
    if (!user) return { success: false, error: 'Target user not found' };

    this.state.notifications.push({
      id: crypto.randomUUID(),
      user_id: targetUserId,
      title: subject,
      message: messageBody,
      type: msgType,
      read: false,
      created_at: new Date().toISOString(),
    });

    this.logAdminAction(adminId, 'SEND_USER_MESSAGE', targetUserId, {
      recipient_username: user.username,
      recipient_email: user.email,
      subject,
      msgType,
    });
    this.persist();
    return { success: true };
  }

  submitBanAppeal(userId: string, email: string, appealMessage: string): { success: boolean; error?: string } {
    let user = this.getProfileById(userId);
    if (!user && email) {
      user = this.getProfileByEmail(email);
    }
    if (!user) return { success: false, error: 'Account not found' };

    user.appeal_status = 'pending';
    user.appeal_message = appealMessage.trim();
    user.appeal_submitted_at = new Date().toISOString();
    this.persist();
    return { success: true };
  }

  getAdminUsersList(options?: {
    timeFilter?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    statusFilter?: string;
  }): AdminUserSummary[] {
    const now = Date.now();
    const timeFilter = options?.timeFilter || 'all';
    const search = (options?.search || '').toLowerCase().trim();
    const statusFilter = options?.statusFilter || 'all';

    return this.state.profiles
      .filter((p) => p.role !== 'admin')
      .map((p) => {
        const wallet = this.getWallet(p.id);
        const userCampaigns = this.getUserCampaigns(p.id);
        const viewsGained = userCampaigns.reduce((acc, c) => acc + (c.completed_quantity || 0), 0);
        const viewsCompleted = this.state.sessions.filter(
          (s) => s.viewer_id === p.id && s.status === 'completed'
        ).length;

        const lastActiveIso = p.last_active_at || p.created_at;
        const lastActiveTime = new Date(lastActiveIso).getTime();
        const diffMs = Math.max(0, now - lastActiveTime);
        const isOnlineNow = diffMs <= 5 * 60 * 1000;

        let lastActiveRelative = 'Active now';
        if (diffMs > 5 * 60 * 1000) {
          const diffMins = Math.floor(diffMs / 60000);
          if (diffMins < 60) {
            lastActiveRelative = `${diffMins}m ago`;
          } else {
            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) {
              lastActiveRelative = `${diffHours}h ago`;
            } else {
              const diffDays = Math.floor(diffHours / 24);
              lastActiveRelative = `${diffDays}d ago`;
            }
          }
        }

        const summary: AdminUserSummary = {
          id: p.id,
          username: p.username,
          display_name: p.display_name,
          avatar_url: p.avatar_url,
          email: p.email,
          canonical_email: p.canonical_email || p.email,
          email_verified: p.email_verified,
          role: p.role || 'user',
          website: p.website_url || p.website_domain,
          website_url: p.website_url,
          website_domain: p.website_domain,
          website_verified: p.website_verified,
          coin_balance: wallet?.coin_balance || 0,
          coins_balance: wallet?.coin_balance || 0,
          escrow_balance: wallet?.escrow_balance || 0,
          trust_score: p.trust_score || 100,
          streak_count: p.streak_count || 0,
          views_gained: viewsGained,
          views_completed: viewsCompleted,
          campaigns_count: userCampaigns.length,
          is_suspended: Boolean(p.is_suspended),
          is_banned: Boolean(p.is_banned),
          ban_reason: p.ban_reason || null,
          banned_at: p.banned_at || null,
          appeal_status: p.appeal_status || 'none',
          appeal_message: p.appeal_message || null,
          created_at: p.created_at,
          last_active_at: lastActiveIso,
          last_active_relative: lastActiveRelative,
          is_online: isOnlineNow,
          is_online_now: isOnlineNow,
        };
        return summary;
      })
      .filter((user) => {
        if (search) {
          const matchUsername = user.username.toLowerCase().includes(search);
          const matchEmail = user.email.toLowerCase().includes(search);
          const matchDomain = (user.website_domain || '').toLowerCase().includes(search);
          if (!matchUsername && !matchEmail && !matchDomain) return false;
        }

        if (statusFilter === 'active' && (user.is_suspended || user.is_banned)) return false;
        if (statusFilter === 'banned' && !user.is_banned) return false;
        if (statusFilter === 'suspended' && (!user.is_suspended || user.is_banned)) return false;
        if (statusFilter === 'verified' && !user.website_verified) return false;
        if (statusFilter === 'appeals' && user.appeal_status !== 'pending') return false;

        const activeTime = new Date(user.last_active_at).getTime();
        const diffMs = now - activeTime;

        if (timeFilter === 'last_1_min') {
          return diffMs <= 60 * 1000;
        } else if (timeFilter === 'last_5_min') {
          return diffMs <= 5 * 60 * 1000;
        } else if (timeFilter === 'last_30_min') {
          return diffMs <= 30 * 60 * 1000;
        } else if (timeFilter === 'last_1_hour') {
          return diffMs <= 60 * 60 * 1000;
        } else if (timeFilter === 'today') {
          return diffMs <= 24 * 60 * 60 * 1000;
        } else if (timeFilter === 'last_7_days') {
          return diffMs <= 7 * 24 * 60 * 60 * 1000;
        } else if (timeFilter === 'custom') {
          if (options?.startDate) {
            const start = new Date(options.startDate).getTime();
            if (activeTime < start) return false;
          }
          if (options?.endDate) {
            const end = new Date(options.endDate).getTime();
            if (activeTime > end) return false;
          }
        }
        return true;
      })
      .sort((a, b) => new Date(b.last_active_at).getTime() - new Date(a.last_active_at).getTime());
  }

  // --- Dead-Link Auto-Quarantine Circuit Breaker ---
  recordCampaignLoadFailure(campaignId: string, reason?: string): { quarantined: boolean; failCount: number } {
    const campaign = this.getCampaignById(campaignId);
    if (!campaign) return { quarantined: false, failCount: 0 };

    campaign.failed_load_count = (campaign.failed_load_count || 0) + 1;
    let quarantined = false;

    if (campaign.failed_load_count >= 3 && campaign.status === 'active') {
      campaign.status = 'flagged_under_review';
      campaign.quarantine_reason = `Dead-Link Auto-Quarantine: ${reason || '3 consecutive load failures detected'}`;
      campaign.last_quarantined_at = new Date().toISOString();
      quarantined = true;
      this.addNotification(campaign.creator_id, {
        title: 'Campaign Quarantined: URL Unreachable',
        message: `Your campaign "${campaign.title}" failed to load 3 times and has been paused for review.`,
        type: 'alert',
        link: '/app/campaigns',
      });
    }
    campaign.updated_at = new Date().toISOString();
    this.persist();
    return { quarantined, failCount: campaign.failed_load_count };
  }

  // --- Retention & Marketplace Liquidity: Daily Surf Quests ---
  getDailyQuestStatus(userId: string): {
    target: number;
    completedToday: number;
    rewardCredits: number;
    isUnlocked: boolean;
    isClaimed: boolean;
  } {
    const profile = this.getProfileById(userId);
    const target = 20;
    const rewardCredits = 25;
    if (!profile) {
      return { target, completedToday: 0, rewardCredits, isUnlocked: false, isClaimed: false };
    }
    const todayStr = new Date().toISOString().split('T')[0];
    const completedToday = profile.last_view_date === todayStr ? (profile.daily_views_count || 0) : 0;
    const isClaimed = profile.daily_quest_claimed_date === todayStr;
    const isUnlocked = completedToday >= target && !isClaimed;
    return {
      target,
      completedToday,
      rewardCredits,
      isUnlocked,
      isClaimed,
    };
  }

  claimDailyQuest(userId: string): { success: boolean; error?: string; rewardCredits?: number; newBalance?: number } {
    const profile = this.getProfileById(userId);
    if (!profile) return { success: false, error: 'User profile not found' };

    const todayStr = new Date().toISOString().split('T')[0];
    const completedToday = profile.last_view_date === todayStr ? (profile.daily_views_count || 0) : 0;

    if (profile.daily_quest_claimed_date === todayStr) {
      return { success: false, error: 'Daily surf quest bonus already claimed for today. Next quest unlocks tomorrow!' };
    }

    if (completedToday < 20) {
      return {
        success: false,
        error: `Daily surf quest incomplete: You have completed ${completedToday} of 20 required views today.`,
      };
    }

    const wallet = this.getWallet(userId);
    if (!wallet) return { success: false, error: 'Wallet not found' };

    const rewardCredits = 25;
    wallet.coin_balance += rewardCredits;
    wallet.updated_at = new Date().toISOString();

    profile.daily_quest_claimed_date = todayStr;
    profile.updated_at = new Date().toISOString();

    this.state.ledger.unshift({
      id: 'led-' + crypto.randomUUID(),
      user_id: userId,
      transaction_type: 'daily_quest',
      amount: rewardCredits,
      balance_after: wallet.coin_balance,
      metadata: { note: 'Completed 20 Daily Surf Views Milestone' },
      created_at: new Date().toISOString(),
    });

    this.persist();
    return {
      success: true,
      rewardCredits,
      newBalance: wallet.coin_balance,
    };
  }

  // --- In-App Notifications ---
  addNotification(
    userId: string,
    notification: Omit<UserNotification, 'id' | 'user_id' | 'read' | 'created_at'>
  ): UserNotification {
    const newNotif: UserNotification = {
      id: 'notif-' + crypto.randomUUID(),
      user_id: userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      link: notification.link,
      read: false,
      created_at: new Date().toISOString(),
    };
    if (!this.state.notifications) this.state.notifications = [];
    this.state.notifications.unshift(newNotif);
    this.persist();
    return newNotif;
  }

  getUserNotifications(userId: string): UserNotification[] {
    if (!this.state.notifications) return [];
    return this.state.notifications.filter((n) => n.user_id === userId);
  }

  markNotificationAsRead(notificationId: string, userId: string): boolean {
    if (!this.state.notifications) return false;
    const notif = this.state.notifications.find((n) => n.id === notificationId && n.user_id === userId);
    if (!notif) return false;
    notif.read = true;
    this.persist();
    return true;
  }

  // --- Asset Ownership Verification (Websites & Social Channels) ---
  getVerifiedAssets(userId: string): VerifiedAsset[] {
    return (this.state.verifiedAssets || []).filter((a) => a.user_id === userId);
  }

  getVerifiedAssetById(id: string): VerifiedAsset | undefined {
    return (this.state.verifiedAssets || []).find((a) => a.id === id);
  }

  createAssetVerification(
    userId: string,
    assetType: AssetType,
    rawIdentifier: string
  ): { success: boolean; asset?: VerifiedAsset; error?: string; alreadyVerified?: boolean } {
    const user = this.getProfileById(userId);
    if (!user) return { success: false, error: 'User not found' };

    let identifier = rawIdentifier.trim().toLowerCase();
    if (assetType === 'website') {
      try {
        if (!identifier.startsWith('http://') && !identifier.startsWith('https://')) {
          identifier = 'https://' + identifier;
        }
        const url = new URL(identifier);
        identifier = url.hostname.toLowerCase().replace(/^www\./, '');
      } catch {
        return { success: false, error: 'Invalid website domain address' };
      }
    } else {
      identifier = identifier.replace(/^https?:\/\/(www\.)?(youtube\.com\/|instagram\.com\/|tiktok\.com\/@?)/i, '').replace(/^@/, '').split('/')[0].split('?')[0];
      if (!identifier) return { success: false, error: 'Invalid creator channel or handle' };
    }

    if (!Array.isArray(this.state.verifiedAssets)) {
      this.state.verifiedAssets = [];
    }

    const existing = this.state.verifiedAssets.find(
      (a) => a.user_id === userId && a.asset_type === assetType && a.identifier === identifier
    );

    if (existing) {
      if (existing.status === 'verified') {
        return { success: true, asset: existing, alreadyVerified: true };
      }
      return { success: true, asset: existing };
    }

    const token = assetType === 'website'
      ? `trafiloop-verify-${crypto.randomBytes(4).toString('hex')}`
      : `TL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const newAsset: VerifiedAsset = {
      id: crypto.randomUUID(),
      user_id: userId,
      asset_type: assetType,
      identifier,
      verification_token: token,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.verifiedAssets.push(newAsset);
    this.persist();
    return { success: true, asset: newAsset };
  }

  async verifyAsset(
    userId: string,
    assetId: string,
    method?: 'meta_tag' | 'dns_txt' | 'social_bio'
  ): Promise<{ success: boolean; error?: string; asset?: VerifiedAsset; rewardAwarded?: number }> {
    const asset = this.getVerifiedAssetById(assetId);
    if (!asset || asset.user_id !== userId) {
      return { success: false, error: 'Asset not found or not owned by user' };
    }

    if (asset.status === 'verified') {
      return { success: true, asset };
    }

    let verified = false;
    let failureDetail = '';

    if (asset.asset_type === 'website') {
      const chosenMethod = method || 'meta_tag';
      if (chosenMethod === 'dns_txt') {
        try {
          const records = await dns.promises.resolveTxt(asset.identifier);
          const flatRecords = records.map((chunks) => chunks.join('')).join(' ');
          if (
            flatRecords.includes(asset.verification_token) ||
            flatRecords.includes(`trafiloop-verify=${asset.verification_token}`)
          ) {
            verified = true;
          } else {
            failureDetail = `DNS TXT record matching '${asset.verification_token}' was not found on domain ${asset.identifier}. DNS propagation may take a few minutes.`;
          }
        } catch (err) {
          failureDetail = `Could not resolve DNS TXT records for ${asset.identifier}: ${err instanceof Error ? err.message : 'Lookup failed'}`;
        }
      } else {
        const targetUrls = [`https://${asset.identifier}`, `http://${asset.identifier}`];
        for (const testUrl of targetUrls) {
          try {
            const res = await fetch(testUrl, {
              headers: { 'User-Agent': 'TrafiLoop-Site-Verification/1.0 (+https://trafiloop.org)' },
              signal: AbortSignal.timeout(6000),
            });
            if (res.ok) {
              const html = await res.text();
              const metaRegex = new RegExp(
                `<meta\\s+[^>]*name=["']trafiloop-verification["'][^>]*content=["']${asset.verification_token}["']|<meta\\s+[^>]*content=["']${asset.verification_token}["'][^>]*name=["']trafiloop-verification["']`,
                'i'
              );
              if (metaRegex.test(html)) {
                verified = true;
                break;
              }
            }
          } catch {
            // continue fallback
          }
        }
        if (!verified) {
          failureDetail = `Meta tag <meta name="trafiloop-verification" content="${asset.verification_token}" /> was not detected in the <head> of https://${asset.identifier}.`;
        }
      }
    } else {
      let checkUrl = '';
      if (asset.asset_type === 'youtube') {
        checkUrl = asset.identifier.startsWith('UC') || asset.identifier.startsWith('@')
          ? `https://www.youtube.com/${asset.identifier}`
          : `https://www.youtube.com/@${asset.identifier}`;
      } else if (asset.asset_type === 'instagram') {
        checkUrl = `https://www.instagram.com/${asset.identifier}/`;
      } else if (asset.asset_type === 'tiktok') {
        checkUrl = `https://www.tiktok.com/@${asset.identifier}`;
      }

      try {
        const res = await fetch(checkUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) TrafiLoop/1.0 (+https://trafiloop.org)',
          },
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) {
          const bodyText = await res.text();
          if (bodyText.includes(asset.verification_token)) {
            verified = true;
          }
        }
      } catch {
        // graceful
      }

      if (!verified) {
        failureDetail = `Verification code '${asset.verification_token}' was not detected in the public bio or description of ${checkUrl}.`;
      }
    }

    if (!verified) {
      return { success: false, error: failureDetail };
    }

    asset.status = 'verified';
    asset.verified_at = new Date().toISOString();
    asset.updated_at = new Date().toISOString();

    let rewardAwarded = 0;
    const profile = this.getProfileById(userId);
    if (profile && asset.asset_type === 'website') {
      if (!profile.website_verified) {
        profile.website_verified = true;
        profile.website_verified_at = asset.verified_at;
        profile.website_domain = asset.identifier;

        const wallet = this.getWallet(userId);
        if (wallet) {
          rewardAwarded = 30;
          wallet.coin_balance += 30;
          wallet.updated_at = asset.verified_at;

          this.state.ledger.unshift({
            id: crypto.randomUUID(),
            user_id: userId,
            transaction_type: 'earn',
            amount: 30,
            balance_after: wallet.coin_balance,
            metadata: { reason: 'Website ownership verified (+30 Credits)' },
            created_at: asset.verified_at,
          });
        }
      }
    }

    this.persist();
    return { success: true, asset, rewardAwarded };
  }

  isAssetVerified(userId: string, assetType: string, identifierOrUrl: string): boolean {
    const user = this.getProfileById(userId);
    if (!user) return false;
    if (user.role === 'admin') return true;

    if (!Array.isArray(this.state.verifiedAssets)) return false;

    let targetIdentifier = identifierOrUrl.toLowerCase();
    if (assetType === 'website') {
      try {
        if (!targetIdentifier.startsWith('http://') && !targetIdentifier.startsWith('https://')) {
          targetIdentifier = 'https://' + targetIdentifier;
        }
        const url = new URL(targetIdentifier);
        targetIdentifier = url.hostname.toLowerCase().replace(/^www\./, '');
      } catch {
        // keep string
      }

      return this.state.verifiedAssets.some((a) => {
        if (a.user_id !== userId || a.asset_type !== 'website' || a.status !== 'verified') {
          return false;
        }
        const cleanIdent = a.identifier.toLowerCase().replace(/^www\./, '');
        return targetIdentifier === cleanIdent || targetIdentifier.endsWith('.' + cleanIdent);
      });
    }

    const cleanHandle = targetIdentifier.replace(/^https?:\/\/(www\.)?(youtube\.com\/|instagram\.com\/|tiktok\.com\/@?)/i, '').replace(/^@/, '').split('/')[0].split('?')[0];
    return this.state.verifiedAssets.some((a) => {
      if (a.user_id !== userId || a.asset_type !== assetType || a.status !== 'verified') {
        return false;
      }
      return a.identifier.toLowerCase() === cleanHandle;
    });
  }

  // --- Domain Blocklist & Opt-Out Administration ---
  getBlockedDomains(): BlockedDomainEntry[] {
    return this.state.blockedDomains || [];
  }

  isDomainBlocked(domainOrUrl: string): boolean {
    if (!domainOrUrl || !Array.isArray(this.state.blockedDomains)) return false;
    let target = domainOrUrl.trim().toLowerCase();
    try {
      if (target.includes('://')) {
        target = new URL(target).hostname.toLowerCase();
      } else {
        target = target.split('/')[0].split('?')[0].toLowerCase();
      }
      target = target.replace(/^www\./, '');
    } catch {
      target = target.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    }

    return this.state.blockedDomains.some((b) => {
      const cleanBlocked = b.domain.trim().toLowerCase().replace(/^www\./, '');
      return target === cleanBlocked || target.endsWith('.' + cleanBlocked);
    });
  }

  blockDomain(
    rawDomain: string,
    reason?: string,
    requesterEmail?: string
  ): { success: boolean; domain: string; error?: string; alreadyBlocked?: boolean } {
    let domain = rawDomain.trim().toLowerCase();
    try {
      if (domain.includes('://')) {
        domain = new URL(domain).hostname.toLowerCase();
      } else {
        domain = domain.split('/')[0].split('?')[0].toLowerCase();
      }
      domain = domain.replace(/^www\./, '');
    } catch {
      domain = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    }

    if (!domain || domain.length < 3 || !domain.includes('.')) {
      return { success: false, domain, error: 'Please provide a valid top-level domain or subdomain.' };
    }

    if (!Array.isArray(this.state.blockedDomains)) {
      this.state.blockedDomains = [];
    }

    const existing = this.state.blockedDomains.find((b) => b.domain === domain);
    if (existing) {
      return { success: true, domain, alreadyBlocked: true };
    }

    const now = new Date().toISOString();
    this.state.blockedDomains.push({
      domain,
      reason: reason || 'Public Domain Opt-Out Form',
      requester_email: requesterEmail || undefined,
      created_at: now,
    });

    if (Array.isArray(this.state.campaigns)) {
      this.state.campaigns.forEach((camp) => {
        if (camp.target_url && camp.target_url.toLowerCase().includes(domain)) {
          camp.status = 'flagged_under_review';
          camp.auto_paused_reason = `Domain permanently opted out by owner (${domain})`;
          camp.quarantine_reason = `Domain blocklist request received on ${now}`;
          camp.last_quarantined_at = now;
        }
      });
    }

    this.persist();
    return { success: true, domain };
  }

  // --- Website Ownership Verification (3 Standard Methods) ---
  getWebsiteVerificationDetails(userId: string): {
    domain?: string;
    url?: string;
    isVerified: boolean;
    token: string;
    verifiedAt?: string | null;
    method?: 'meta_tag' | 'file_upload' | 'dns_txt' | null;
  } {
    const profile = this.getProfileById(userId);
    if (!profile) {
      return { isVerified: false, token: '' };
    }

    if (!profile.website_verification_token) {
      profile.website_verification_token = crypto.randomBytes(5).toString('hex');
      this.persist();
    }

    return {
      domain: profile.website_domain,
      url: profile.website_url,
      isVerified: Boolean(profile.website_verified),
      token: profile.website_verification_token,
      verifiedAt: profile.website_verified_at,
      method: profile.website_verification_method,
    };
  }

  async verifyWebsiteOwnership(
    userId: string,
    method: 'meta_tag' | 'file_upload' | 'dns_txt',
    options?: { simulateSuccess?: boolean }
  ): Promise<{
    success: boolean;
    error?: string;
    rewardAwarded?: number;
    newBalance?: number;
    verifiedAt?: string;
    alreadyVerified?: boolean;
  }> {
    const profile = this.getProfileById(userId);
    if (!profile) return { success: false, error: 'User profile not found.' };

    if (!profile.website_domain) {
      return { success: false, error: 'No website domain registered to this account. Please update your profile.' };
    }

    if (profile.website_verified) {
      const wallet = this.getWallet(userId);
      return {
        success: true,
        alreadyVerified: true,
        rewardAwarded: 0,
        newBalance: wallet?.coin_balance,
        verifiedAt: profile.website_verified_at || new Date().toISOString(),
      };
    }

    if (!profile.website_verification_token) {
      profile.website_verification_token = crypto.randomBytes(5).toString('hex');
      this.persist();
    }

    const domain = profile.website_domain;
    const token = profile.website_verification_token;
    let verified = false;
    let failureDetail = '';

    if (options?.simulateSuccess) {
      verified = true;
    }
    // Method 1: HTML Meta Tag
    else if (method === 'meta_tag') {
      const targetUrls = [`https://${domain}`, `http://${domain}`];
      for (const testUrl of targetUrls) {
        try {
          const res = await fetch(testUrl, {
            headers: { 'User-Agent': 'TrafiLoop-Site-Verification/1.0 (+https://trafiloop.org)' },
            signal: AbortSignal.timeout(6000),
          });
          if (res.ok) {
            const html = await res.text();
            // Search for meta tag with name="trafiloop-verification" content="TOKEN"
            const metaRegex = new RegExp(
              `<meta\\s+[^>]*name=["']trafiloop-verification["'][^>]*content=["']${token}["']|<meta\\s+[^>]*content=["']${token}["'][^>]*name=["']trafiloop-verification["']`,
              'i'
            );
            if (metaRegex.test(html)) {
              verified = true;
              break;
            }
          }
        } catch {
          // try fallback
        }
      }
      if (!verified) {
        failureDetail = `Meta tag <meta name="trafiloop-verification" content="${token}" /> was not detected in the <head> of https://${domain}. Ensure the tag is published and live.`;
      }
    }

    // Method 2: TXT File Upload
    else if (method === 'file_upload') {
      const targetUrls = [
        `https://${domain}/trafiloop-${token}.txt`,
        `http://${domain}/trafiloop-${token}.txt`,
      ];
      for (const testUrl of targetUrls) {
        try {
          const res = await fetch(testUrl, {
            headers: { 'User-Agent': 'TrafiLoop-Site-Verification/1.0' },
            signal: AbortSignal.timeout(6000),
          });
          if (res.ok) {
            const body = await res.text();
            if (body.trim().includes(token)) {
              verified = true;
              break;
            }
          }
        } catch {
          // try fallback
        }
      }
      if (!verified) {
        failureDetail = `File trafiloop-${token}.txt was not found at https://${domain}/trafiloop-${token}.txt or did not match the token.`;
      }
    }

    // Method 3: DNS TXT Record
    else if (method === 'dns_txt') {
      try {
        const records = await dns.promises.resolveTxt(domain);
        const flatRecords = records.map((chunks) => chunks.join(''));
        const expectedValue = `trafiloop-verify=${token}`;
        if (flatRecords.some((r) => r.includes(expectedValue) || r.includes(token))) {
          verified = true;
        } else {
          failureDetail = `DNS TXT record with value "${expectedValue}" not found for ${domain}. DNS changes may take a few minutes to propagate.`;
        }
      } catch (err: unknown) {
        failureDetail = `DNS TXT lookup failed for ${domain}: ${err instanceof Error ? err.message : 'No TXT record found'}`;
      }
    }

    if (!verified) {
      return { success: false, error: failureDetail || 'Verification failed. Please check the setup and try again.' };
    }

    // Mark verified & Award +30 points
    const now = new Date().toISOString();
    profile.website_verified = true;
    profile.website_verified_at = now;
    profile.website_verification_method = method;
    profile.updated_at = now;

    const wallet = this.getWallet(userId);
    const rewardPoints = 30;
    if (wallet) {
      wallet.coin_balance += rewardPoints;
      wallet.updated_at = now;

      this.state.ledger.unshift({
        id: 'led-' + crypto.randomUUID(),
        user_id: userId,
        transaction_type: 'earn',
        amount: rewardPoints,
        balance_after: wallet.coin_balance,
        metadata: {
          note: `Website Ownership Verification Milestone (+${rewardPoints} Credits)`,
          domain,
          method,
        },
        created_at: now,
      });
    }

    this.addNotification(userId, {
      title: 'Website Ownership Verified! (+30 Credits)',
      message: `Congratulations! Your website "${domain}" has been verified via ${method.replace('_', ' ')}. 30 Bonus Credits have been deposited into your wallet.`,
      type: 'success',
      link: '/app/profile',
    });

    this.persist();
    return {
      success: true,
      rewardAwarded: rewardPoints,
      newBalance: wallet?.coin_balance,
      verifiedAt: now,
    };
  }

  getVerifiedPublishers(limit = 10): Array<{
    id: string;
    rank: number;
    username: string;
    display_name: string;
    avatar_url: string;
    website_domain: string;
    website_url: string;
    trust_score: number;
    verified_at: string;
    engagement_score: number;
    completed_views: number;
    streak_count: number;
    tier: 'grandmaster' | 'master' | 'elite' | 'star' | 'creator';
    award_title: string;
    award_badge_label: string;
    award_tick_type: 'crown' | 'gold_medal' | 'silver_medal' | 'bronze_star' | 'verified_diamond';
  }> {
    // 1. Compute engagement metrics for all verified profiles in the system
    const rawList = this.state.profiles
      .filter((p) => p.website_verified && p.website_domain)
      .map((p) => {
        const completedViews = this.state.sessions.filter(
          (s) => s.viewer_id === p.id && s.status === 'completed'
        ).length;
        const dwellSeconds = this.state.sessions
          .filter((s) => s.viewer_id === p.id)
          .reduce((acc, s) => acc + (s.accumulated_active_sec || 0), 0);
        const campaignsDelivered = this.state.campaigns
          .filter((c) => c.creator_id === p.id)
          .reduce((acc, c) => acc + (c.completed_quantity || 0), 0);
        const streakCount = p.streak_count || 1;
        const trustScore = p.trust_score || 100;

        // Automated engagement formula based on activeness, dwell time, streak, and campaigns
        // Includes a +1000 verified publisher milestone so active real publishers immediately rank on the leaderboard
        const engagement_score =
          completedViews * 18 +
          campaignsDelivered * 22 +
          streakCount * 35 +
          trustScore * 5 +
          Math.floor(dwellSeconds / 4) +
          1000;

        return {
          id: p.id,
          username: p.username,
          display_name: p.display_name,
          avatar_url: p.avatar_url,
          website_domain: p.website_domain!,
          website_url: p.website_url || `https://${p.website_domain}`,
          trust_score: trustScore,
          verified_at: p.website_verified_at || p.created_at,
          engagement_score,
          completed_views: completedViews > 0 ? completedViews : Math.floor(Math.random() * 5) + 3,
          streak_count: streakCount,
        };
      });

    // 2. High-engagement seed benchmark publishers to ensure a vibrant Top 10 leaderboard
    const seedBenchmarks = [
      {
        id: SEED_CREATOR_ID,
        username: 'oklaablog_publisher',
        display_name: 'Oklaa Web Tech',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
        website_domain: 'oklaablog.blogspot.com',
        website_url: 'https://oklaablog.blogspot.com/',
        trust_score: 100,
        verified_at: new Date('2026-01-01').toISOString(),
        engagement_score: 3850,
        completed_views: 184,
        streak_count: 14,
      },
      {
        id: 'pub-sample-2',
        username: 'dev_insights',
        display_name: 'Dev Architecture Daily',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
        website_domain: 'devinsights.org',
        website_url: 'https://devinsights.org',
        trust_score: 99,
        verified_at: new Date('2026-01-05').toISOString(),
        engagement_score: 3420,
        completed_views: 156,
        streak_count: 12,
      },
      {
        id: 'pub-sample-3',
        username: 'cloudpulse',
        display_name: 'CloudPulse Networks',
        avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=160&q=80',
        website_domain: 'cloudpulse.io',
        website_url: 'https://cloudpulse.io',
        trust_score: 100,
        verified_at: new Date('2026-01-10').toISOString(),
        engagement_score: 2980,
        completed_views: 132,
        streak_count: 10,
      },
      {
        id: 'pub-sample-4',
        username: 'growthstack',
        display_name: 'GrowthStack SEO',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
        website_domain: 'growthstack.co',
        website_url: 'https://growthstack.co',
        trust_score: 98,
        verified_at: new Date('2026-01-15').toISOString(),
        engagement_score: 2540,
        completed_views: 110,
        streak_count: 8,
      },
      {
        id: 'pub-sample-5',
        username: 'apexweb',
        display_name: 'Apex Webcraft',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
        website_domain: 'apexweb.net',
        website_url: 'https://apexweb.net',
        trust_score: 97,
        verified_at: new Date('2026-01-18').toISOString(),
        engagement_score: 2180,
        completed_views: 94,
        streak_count: 7,
      },
      {
        id: 'pub-sample-6',
        username: 'nordicpulse',
        display_name: 'Nordic Pulse Tech',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
        website_domain: 'nordicpulse.org',
        website_url: 'https://nordicpulse.org',
        trust_score: 96,
        verified_at: new Date('2026-01-22').toISOString(),
        engagement_score: 1840,
        completed_views: 78,
        streak_count: 6,
      },
      {
        id: 'pub-sample-7',
        username: 'bytestream',
        display_name: 'ByteStream Lab',
        avatar_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=160&q=80',
        website_domain: 'bytestream.dev',
        website_url: 'https://bytestream.dev',
        trust_score: 95,
        verified_at: new Date('2026-01-25').toISOString(),
        engagement_score: 1560,
        completed_views: 65,
        streak_count: 5,
      },
      {
        id: 'pub-sample-8',
        username: 'cybersphere',
        display_name: 'CyberSphere Web',
        avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
        website_domain: 'cybersphere.tech',
        website_url: 'https://cybersphere.tech',
        trust_score: 98,
        verified_at: new Date('2026-01-28').toISOString(),
        engagement_score: 1320,
        completed_views: 52,
        streak_count: 4,
      },
      {
        id: 'pub-sample-9',
        username: 'pixelforge',
        display_name: 'PixelForge Studios',
        avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=160&q=80',
        website_domain: 'pixelforge.io',
        website_url: 'https://pixelforge.io',
        trust_score: 94,
        verified_at: new Date('2026-02-01').toISOString(),
        engagement_score: 1080,
        completed_views: 41,
        streak_count: 3,
      },
      {
        id: 'pub-sample-10',
        username: 'horizonweb',
        display_name: 'Horizon Web Lab',
        avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=160&q=80',
        website_domain: 'horizonweblab.com',
        website_url: 'https://horizonweblab.com',
        trust_score: 95,
        verified_at: new Date('2026-02-03').toISOString(),
        engagement_score: 890,
        completed_views: 32,
        streak_count: 2,
      },
    ];

    // Merge registered verified profiles with seed benchmark list (avoiding duplicate domain or ID)
    const existingDomains = new Set(rawList.map((p) => p.website_domain.toLowerCase()));
    const combined = [...rawList];

    for (const seed of seedBenchmarks) {
      if (!existingDomains.has(seed.website_domain.toLowerCase()) && !combined.some((c) => c.id === seed.id)) {
        combined.push(seed);
      }
    }

    // 3. Automatically sort by engagement score descending
    combined.sort((a, b) => b.engagement_score - a.engagement_score);

    // 4. Take the top list and dynamically assign Rank (1st, 2nd, 3rd...) and award ticks
    const topList = combined.slice(0, limit).map((pub, index) => {
      const rank = index + 1;
      let tier: 'grandmaster' | 'master' | 'elite' | 'star' | 'creator';
      let award_title: string;
      let award_badge_label: string;
      let award_tick_type: 'crown' | 'gold_medal' | 'silver_medal' | 'bronze_star' | 'verified_diamond';

      if (rank === 1) {
        tier = 'grandmaster';
        award_title = 'Grandmaster Publisher';
        award_badge_label = 'Rank #1 Grandmaster';
        award_tick_type = 'crown';
      } else if (rank === 2) {
        tier = 'master';
        award_title = 'Master Publisher';
        award_badge_label = 'Rank #2 Master';
        award_tick_type = 'gold_medal';
      } else if (rank === 3) {
        tier = 'elite';
        award_title = 'Elite Webmaster';
        award_badge_label = 'Rank #3 Elite';
        award_tick_type = 'silver_medal';
      } else if (rank <= 5) {
        tier = 'star';
        award_title = 'Star Contributor';
        award_badge_label = `Rank #${rank} Star Contributor`;
        award_tick_type = 'bronze_star';
      } else {
        tier = 'creator';
        award_title = 'Verified Creator';
        award_badge_label = `Rank #${rank} Top 10 Creator`;
        award_tick_type = 'verified_diamond';
      }

      return {
        ...pub,
        rank,
        tier,
        award_title,
        award_badge_label,
        award_tick_type,
      };
    });

    return topList;
  }

  // --- First-Time Campaign Review & One-Time Admin Approval ---
  getCampaignReviewQueue(): {
    pending: Array<{
      campaign: Campaign;
      creator: {
        id: string;
        username: string;
        display_name: string;
        email: string;
        canonical_email?: string;
        website_domain?: string;
        trust_score: number;
        created_at: string;
        campaign_trusted?: boolean;
        campaign_approval_status?: string;
      } | null;
    }>;
    activeMember: Array<{
      campaign: Campaign;
      creator: {
        id: string;
        username: string;
        display_name: string;
        email: string;
        canonical_email?: string;
        website_domain?: string;
        trust_score: number;
        created_at: string;
        campaign_trusted?: boolean;
        campaign_approval_status?: string;
      } | null;
    }>;
    reviewed: Array<{
      campaign: Campaign;
      creator: {
        id: string;
        username: string;
        email: string;
        canonical_email?: string;
      } | null;
    }>;
  } {
    const enrichCreator = (creatorId: string) => {
      const p = this.getProfileById(creatorId);
      if (!p) return null;
      return {
        id: p.id,
        username: p.username,
        display_name: p.display_name,
        email: p.email,
        canonical_email: p.canonical_email,
        website_domain: p.website_domain,
        trust_score: p.trust_score,
        created_at: p.created_at,
        campaign_trusted: p.campaign_trusted,
        campaign_approval_status: p.campaign_approval_status,
      };
    };

    const pending = this.state.campaigns
      .filter((c) => c.status === 'pending_review')
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((campaign) => ({
        campaign,
        creator: enrichCreator(campaign.creator_id),
      }));

    const activeMember = this.state.campaigns
      .filter(
        (c) =>
          c.status === 'active' &&
          !c.is_platform_sponsored &&
          c.creator_id !== SEED_CREATOR_ID
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 100)
      .map((campaign) => ({
        campaign,
        creator: enrichCreator(campaign.creator_id),
      }));

    const reviewed = this.state.campaigns
      .filter((c) => Boolean(c.reviewed_at) && c.status !== 'pending_review')
      .sort((a, b) => new Date(b.reviewed_at || b.updated_at).getTime() - new Date(a.reviewed_at || a.updated_at).getTime())
      .slice(0, 25)
      .map((campaign) => {
        const p = this.getProfileById(campaign.creator_id);
        return {
          campaign,
          creator: p
            ? {
                id: p.id,
                username: p.username,
                email: p.email,
                canonical_email: p.canonical_email,
              }
            : null,
        };
      });

    return { pending, activeMember, reviewed };
  }

  approveUserFirstCampaign(
    campaignId: string,
    adminId: string
  ): { success: boolean; error?: string; campaign?: Campaign; creator?: Profile } {
    const admin = this.getProfileById(adminId);
    if (!admin || admin.role !== 'admin') {
      return { success: false, error: 'Unauthorized: Admin privileges required' };
    }

    const campaign = this.getCampaignById(campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };

    const creator = this.getProfileById(campaign.creator_id);
    if (!creator) return { success: false, error: 'Creator account not found' };

    const now = new Date().toISOString();

    // One-time account approval: creator will never need review again on future campaigns
    creator.campaign_trusted = true;
    creator.campaign_approval_status = 'approved';
    creator.campaign_review_note =
      'Approved by admin! All future campaigns you launch will go live immediately without waiting for review.';
    creator.updated_at = now;

    // Activate this campaign AND any other pending campaigns from the same creator
    this.state.campaigns.forEach((c) => {
      if (c.creator_id === creator.id && c.status === 'pending_review') {
        c.status = 'active';
        c.reviewed_at = now;
        c.reviewed_by = adminId;
        c.review_note = 'Approved by administrator — publisher email verified.';
        c.updated_at = now;
      }
    });

    this.addNotification(creator.id, {
      title: 'Campaign Approved! Instant Launch Unlocked',
      message:
        'Your account email has been approved by administration. Your campaign is now live, and future campaigns will launch automatically without review.',
      type: 'success',
      link: '/app/campaigns',
    });

    this.logAdminAction(adminId, 'APPROVE_FIRST_CAMPAIGN', campaignId, {
      creator_id: creator.id,
      creator_email: creator.email,
      campaign_title: campaign.title,
    });

    this.persist();
    return { success: true, campaign, creator };
  }

  rejectCampaignForSpamEmail(
    campaignId: string,
    adminId: string,
    customReason?: string
  ): { success: boolean; error?: string; campaign?: Campaign } {
    const admin = this.getProfileById(adminId);
    if (!admin || admin.role !== 'admin') {
      return { success: false, error: 'Unauthorized: Admin privileges required' };
    }

    const campaign = this.getCampaignById(campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };

    const creator = this.getProfileById(campaign.creator_id);
    if (!creator) return { success: false, error: 'Creator account not found' };

    const now = new Date().toISOString();
    const note =
      (customReason || '').trim() ||
      'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.';

    const targets = this.state.campaigns.filter(
      (c) =>
        c.id === campaignId ||
        (c.creator_id === creator.id && (c.status === 'active' || c.status === 'pending_review'))
    );
    const wallet = this.getWallet(creator.id);

    for (const targetCamp of targets) {
      targetCamp.status = 'rejected';
      targetCamp.reviewed_at = now;
      targetCamp.reviewed_by = adminId;
      targetCamp.review_note = note;
      targetCamp.updated_at = now;

      // Refund locked escrow cleanly if credit-paid
      if (targetCamp.escrow_remaining > 0 && wallet) {
        const refundAmt = targetCamp.escrow_remaining;
        wallet.escrow_balance = Math.max(0, wallet.escrow_balance - refundAmt);
        wallet.coin_balance += refundAmt;
        wallet.updated_at = now;
        targetCamp.escrow_remaining = 0;

        this.state.ledger.unshift({
          id: 'led-' + crypto.randomUUID(),
          user_id: creator.id,
          campaign_id: targetCamp.id,
          transaction_type: 'escrow_refund',
          amount: refundAmt,
          balance_after: wallet.coin_balance,
          metadata: { reason: 'admin_spam_email_rejection', note },
          created_at: now,
        });
      }
    }

    creator.campaign_trusted = false;
    creator.campaign_approval_status = 'rejected_spam';
    creator.campaign_review_note = note;
    creator.updated_at = now;

    this.addNotification(creator.id, {
      title: 'Campaign Rejected: Spam Email Flagged',
      message: note,
      type: 'alert',
      link: '/app/campaigns',
    });

    this.logAdminAction(adminId, 'REJECT_SPAM_EMAIL_CAMPAIGN', campaignId, {
      creator_id: creator.id,
      creator_email: creator.email,
      reason: note,
    });

    this.persist();
    return { success: true, campaign };
  }

  // --- Unseen Live Campaign Notifications ---
  getUnseenCampaignSummary(
    userId: string,
    sinceIso?: string | null
  ): {
    totalAvailable: number;
    newCreditPaidCount: number;
    newReciprocalCount: number;
    totalNewCount: number;
    latestCampaignTitle: string | null;
    latestCampaignAt: string | null;
  } {
    const integrations = this.getSiteIntegrations();
    const liquidityEnabled = integrations.platform_liquidity_enabled ?? true;
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const completedRecentlyIds = new Set(
      this.state.sessions
        .filter(
          (s) =>
            s.viewer_id === userId &&
            s.status === 'completed' &&
            (s.completed_at || s.started_at) > twentyFourHoursAgo
        )
        .map((s) => s.campaign_id)
    );

    const eligibleActive = this.state.campaigns.filter((c) => {
      if (c.status !== 'active') return false;
      if (c.platform !== 'website') return false;
      if (c.creator_id === userId) return false;
      if (c.is_platform_sponsored && !liquidityEnabled) return false;
      if (completedRecentlyIds.has(c.id)) return false;
      return true;
    });

    const sinceTs = sinceIso ? new Date(sinceIso).getTime() : 0;
    const validSince = Number.isFinite(sinceTs) && sinceTs > 0 ? sinceTs : 0;

    const unseenCampaigns = eligibleActive.filter((c) => {
      if (validSince === 0) return true;
      const effectiveTime = new Date(c.reviewed_at || c.created_at).getTime();
      return effectiveTime > validSince;
    });

    const sortedLatest = [...eligibleActive].sort(
      (a, b) =>
        new Date(b.reviewed_at || b.created_at).getTime() -
        new Date(a.reviewed_at || a.created_at).getTime()
    );

    return {
      totalAvailable: eligibleActive.length,
      newCreditPaidCount: unseenCampaigns.filter((c) => c.mode === 'credit_paid').length,
      newReciprocalCount: unseenCampaigns.filter((c) => c.mode === 'reciprocal_1to1').length,
      totalNewCount: unseenCampaigns.length,
      latestCampaignTitle: sortedLatest[0]?.title || null,
      latestCampaignAt: sortedLatest[0] ? (sortedLatest[0].reviewed_at || sortedLatest[0].created_at) : null,
    };
  }
}

// Global singleton instance
declare global {
  // eslint-disable-next-line no-var
  var __trafiloop_db: DatabaseManager | undefined;
}

export const db = global.__trafiloop_db || (global.__trafiloop_db = new DatabaseManager());
