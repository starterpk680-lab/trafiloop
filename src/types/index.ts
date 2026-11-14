export type PlatformType = 'website' | 'youtube' | 'instagram' | 'tiktok';
export type CampaignMode = 'reciprocal_1to1' | 'credit_paid';
export type ActionType = 'view' | 'watch_like' | 'watch_subscribe';
export type CampaignStatus = 'active' | 'paused' | 'completed' | 'flagged_under_review';

export type TransactionType =
  | 'welcome_bonus'
  | 'referral_reward'
  | 'daily_streak'
  | 'earn'
  | 'spend'
  | 'escrow_lock'
  | 'escrow_refund'
  | 'clawback';

export type ReferralStatus = 'pending_verification' | 'in_progress' | 'rewarded' | 'rejected';
export type SessionStatus = 'in_progress' | 'watch_verified' | 'completed' | 'expired' | 'abandoned';

export type FraudCategory =
  | 'malicious_redirect'
  | 'frame_busting'
  | 'broken_url'
  | 'bot_fake_account'
  | 'unsafe_prohibited';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio?: string;
  avatar_url?: string;
  email: string;
  referral_code: string;
  referred_by?: string | null;
  welcome_bonus_claimed: boolean;
  trust_score: number;
  streak_count: number;
  last_streak_at?: string | null;
  is_suspended: boolean;
  created_at: string;
  role?: 'user' | 'admin';
}

export interface Wallet {
  user_id: string;
  coin_balance: number;
  escrow_balance: number;
  updated_at: string;
}

export interface CreditLedgerItem {
  id: string;
  user_id: string;
  campaign_id?: string | null;
  session_id?: string | null;
  transaction_type: TransactionType;
  amount: number;
  balance_after: number;
  created_at: string;
}

export interface ReferralItem {
  id: string;
  referrer_id: string;
  referred_user_id: string;
  referred_username?: string;
  verified_views_completed: number;
  status: ReferralStatus;
  reward_amount: number;
  created_at: string;
  rewarded_at?: string | null;
}

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: 'youtube' | 'instagram' | 'tiktok';
  platform_user_id: string;
  handle: string;
  avatar_url?: string;
  is_connected: boolean;
  verified_at: string;
}

export interface Campaign {
  id: string;
  creator_id: string;
  creator_username?: string;
  creator_trust_score?: number;
  platform: PlatformType;
  mode: CampaignMode;
  action_type: ActionType;
  title: string;
  target_url: string;
  required_duration_sec: 15 | 30 | 45 | 60 | 120 | 180;
  target_quantity: number;
  completed_quantity: number;
  cost_per_action: number;
  escrow_remaining: number;
  status: CampaignStatus;
  created_at: string;
}

export interface ExchangeSession {
  id: string;
  viewer_id: string;
  campaign_id: string;
  platform: PlatformType;
  session_nonce: string;
  started_at: string;
  last_heartbeat_at: string;
  accumulated_active_sec: number;
  watch_unlocked_at?: string | null;
  completed_at?: string | null;
  status: SessionStatus;
  campaign?: Campaign;
}

export interface FraudReport {
  id: string;
  reporter_id: string;
  reporter_username?: string;
  reported_campaign_id: string;
  campaign_title?: string;
  reported_user_id?: string;
  reason_category: FraudCategory;
  description: string;
  evidence_metadata?: Record<string, unknown>;
  status: 'pending' | 'verified_scam' | 'dismissed';
  resolved_by?: string | null;
  created_at: string;
}

export interface SiteIntegrations {
  id: number;
  google_site_verification_tag: string;
  google_adsense_publisher_id: string;
  google_adsense_head_script: string;
  adsense_enabled: boolean;
  ad_slot_dashboard_banner: string;
  ad_slot_viewer_sidebar: string;
  updated_by?: string | null;
  updated_at: string;
}
