export type PlatformChannel = 'website' | 'youtube' | 'instagram' | 'tiktok';

export type CampaignMode = 'reciprocal_1to1' | 'credit_paid';

export type ActionType = 'view' | 'watch_like' | 'watch_subscribe';

export type CampaignStatus =
  | 'active'
  | 'paused'
  | 'completed'
  | 'flagged_under_review'
  | 'pending_review'
  | 'rejected';

export type TransactionType =
  | 'welcome_bonus'
  | 'referral_reward'
  | 'daily_streak'
  | 'daily_quest'
  | 'earn'
  | 'spend'
  | 'escrow_lock'
  | 'escrow_refund'
  | 'clawback';

export type SessionStatus = 'in_progress' | 'watch_verified' | 'completed' | 'expired' | 'abandoned';

export type FraudReasonCategory =
  | 'malicious_redirect'
  | 'frame_busting'
  | 'broken_link'
  | 'bot_fake_account'
  | 'prohibited_content';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  email: string;
  canonical_email?: string;
  email_verified: boolean;
  email_verification_code?: string;
  email_verification_token?: string;
  email_verification_expires_at?: string;
  referral_code: string;
  referred_by: string | null;
  welcome_bonus_claimed: boolean;
  trust_score: number;
  streak_count: number;
  last_streak_at: string | null;
  ip_hash?: string;
  device_hash?: string;
  daily_views_count?: number;
  last_view_date?: string;
  daily_quest_claimed_date?: string;
  website_url?: string;
  website_domain?: string;
  website_verified?: boolean;
  website_verification_token?: string;
  website_verified_at?: string | null;
  website_verification_method?: 'meta_tag' | 'file_upload' | 'dns_txt' | null;
  last_active_at?: string;
  is_suspended: boolean;
  is_banned?: boolean;
  ban_reason?: string | null;
  banned_at?: string | null;
  appeal_status?: 'none' | 'pending' | 'rejected' | 'approved';
  appeal_message?: string | null;
  appeal_submitted_at?: string | null;
  campaign_trusted?: boolean;
  campaign_approval_status?: 'none' | 'pending' | 'approved' | 'rejected_spam';
  campaign_review_note?: string | null;
  last_login_at?: string;
  inactivity_email_sent_at?: string | null;
  inactivity_email_template?: string | null;
  inactivity_warning_deadline_at?: string | null;
  profile_policy_blocked?: boolean;
  profile_policy_block_reason?: string | null;
  profile_policy_blocked_at?: string | null;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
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
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface Campaign {
  id: string;
  creator_id: string;
  creator_username?: string;
  creator_avatar?: string;
  platform: PlatformChannel;
  mode: CampaignMode;
  action_type: ActionType;
  title: string;
  target_url: string;
  required_duration_sec: number;
  target_quantity: number;
  completed_quantity: number;
  cost_per_action: number;
  escrow_remaining: number;
  status: CampaignStatus;
  is_platform_sponsored?: boolean;
  priority_score?: number;
  auto_paused_reason?: string;
  last_quarantined_at?: string;
  quarantine_reason?: string;
  failed_load_count?: number;
  review_note?: string | null;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  viewer_completed?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReciprocalReturnVisit {
  id: string;
  campaign_id: string;
  campaign_title: string;
  campaign_owner_id: string;
  watcher_id: string;
  watcher_username: string;
  submitted_url: string;
  required_duration_sec: number;
  status: 'pending' | 'completed';
  pause_email_sent?: boolean;
  created_at: string;
  completed_at?: string | null;
}

export type EngagementEmailType =
  | 'inactive_marketing'
  | 'inactivity_policy_block'
  | 'reciprocal_3_pause'
  | 'campaign_success_launch'
  | 'campaign_success_completed';

export interface EngagementEmailLog {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  email: string;
  email_type: EngagementEmailType;
  template_name: string;
  subject: string;
  mocked?: boolean;
  sent_at: string;
  deadline_at?: string | null;
  user_returned_after_email?: boolean;
}

export interface ExchangeSession {
  id: string;
  viewer_id: string;
  campaign_id: string;
  platform: PlatformChannel;
  session_nonce: string;
  started_at: string;
  last_heartbeat_at: string;
  accumulated_active_sec: number;
  watch_unlocked_at?: string | null;
  completed_at?: string | null;
  status: SessionStatus;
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

export type AssetType = 'website' | 'youtube' | 'instagram' | 'tiktok';
export type AssetVerificationStatus = 'pending' | 'verified';

export interface VerifiedAsset {
  id: string;
  user_id: string;
  asset_type: AssetType;
  identifier: string; // root domain (e.g. example.com) or social handle/channel ID
  verification_token: string; // e.g. trafiloop-verify-abc12345 or TL-XXXXX
  status: AssetVerificationStatus;
  verified_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlockedDomainEntry {
  domain: string;
  reason?: string;
  requester_email?: string;
  created_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_user_id: string;
  referred_username?: string;
  referred_avatar?: string;
  verified_views_completed: number;
  status: 'pending_verification' | 'in_progress' | 'rewarded' | 'rejected';
  reward_amount: number;
  is_self_referral_flagged?: boolean;
  flag_reason?: string;
  created_at: string;
  rewarded_at?: string | null;
}

export interface FraudReport {
  id: string;
  reporter_id: string;
  reported_campaign_id: string;
  reported_campaign_title?: string;
  reported_user_id?: string | null;
  reason_category: FraudReasonCategory;
  description: string;
  evidence_metadata?: Record<string, unknown>;
  status: 'pending' | 'verified_scam' | 'dismissed';
  resolved_by?: string | null;
  created_at: string;
}

export interface UserNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
  link?: string;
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
  platform_liquidity_enabled?: boolean;
  updated_by?: string | null;
  updated_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  admin_username?: string;
  action: string;
  target_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserSummary {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  email: string;
  canonical_email: string;
  email_verified: boolean;
  role: 'user' | 'admin';
  website?: string;
  website_url?: string;
  website_domain?: string;
  website_verified?: boolean;
  coin_balance: number;
  coins_balance: number;
  escrow_balance: number;
  trust_score: number;
  streak_count: number;
  views_gained: number; // Delivered views to their campaigns
  views_completed: number; // Completed views as viewer
  campaigns_count: number;
  is_suspended: boolean;
  is_banned: boolean;
  ban_reason?: string | null;
  banned_at?: string | null;
  appeal_status: 'none' | 'pending' | 'rejected' | 'approved';
  appeal_message?: string | null;
  created_at: string;
  last_active_at: string;
  last_active_relative: string;
  is_online: boolean;
  is_online_now: boolean;
}

