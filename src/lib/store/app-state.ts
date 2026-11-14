import { 
  Profile, 
  Wallet, 
  CreditLedgerItem, 
  ReferralItem, 
  SocialAccount, 
  Campaign, 
  ExchangeSession, 
  FraudReport, 
  SiteIntegrations, 
  PlatformType, 
  CampaignMode, 
  ActionType, 
  FraudCategory 
} from '@/types';
import { isDisposableEmail } from '@/lib/security/disposable-domains';

export interface InitialData {
  currentUser: Profile | null;
  wallet: Wallet | null;
  profiles: Profile[];
  wallets: Record<string, Wallet>;
  creditLedger: CreditLedgerItem[];
  referrals: ReferralItem[];
  socialAccounts: SocialAccount[];
  campaigns: Campaign[];
  exchangeSessions: ExchangeSession[];
  fraudReports: FraudReport[];
  siteIntegrations: SiteIntegrations;
}

// Deterministic seed data
export const SEED_PROFILES: Profile[] = [
  {
    id: 'usr_alex_01',
    username: 'alex_creator',
    display_name: 'Alex Vance',
    bio: 'Tech YouTuber & Indie Hacker building open tools.',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    email: 'alex@creativestudio.io',
    referral_code: 'ALEX2026',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 98,
    streak_count: 5,
    last_streak_at: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
    is_suspended: false,
    created_at: new Date(Date.now() - 30 * 86400 * 1000).toISOString(),
    role: 'user',
  },
  {
    id: 'usr_sara_02',
    username: 'sara_growth',
    display_name: 'Sara Chen',
    bio: 'Digital marketer driving organic reach across social networks.',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    email: 'sara@growthloop.dev',
    referral_code: 'SARA99',
    referred_by: 'usr_alex_01',
    welcome_bonus_claimed: true,
    trust_score: 95,
    streak_count: 3,
    last_streak_at: new Date(Date.now() - 25 * 3600 * 1000).toISOString(),
    is_suspended: false,
    created_at: new Date(Date.now() - 14 * 86400 * 1000).toISOString(),
    role: 'user',
  },
  {
    id: 'usr_admin_00',
    username: 'trafiloop_admin',
    display_name: 'System Security Admin',
    bio: 'Platform trust & security monitor.',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    email: 'admin@trafiloop.org',
    referral_code: 'ADMINLOOP',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 30,
    last_streak_at: new Date().toISOString(),
    is_suspended: false,
    created_at: new Date(Date.now() - 120 * 86400 * 1000).toISOString(),
    role: 'admin',
  }
];

export const SEED_WALLETS: Record<string, Wallet> = {
  usr_alex_01: {
    user_id: 'usr_alex_01',
    coin_balance: 1450,
    escrow_balance: 300,
    updated_at: new Date().toISOString(),
  },
  usr_sara_02: {
    user_id: 'usr_sara_02',
    coin_balance: 820,
    escrow_balance: 0,
    updated_at: new Date().toISOString(),
  },
  usr_admin_00: {
    user_id: 'usr_admin_00',
    coin_balance: 50000,
    escrow_balance: 0,
    updated_at: new Date().toISOString(),
  }
};

export const SEED_SOCIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: 'soc_yt_01',
    user_id: 'usr_alex_01',
    platform: 'youtube',
    platform_user_id: 'UC_alex_tech_review',
    handle: '@AlexTechReview',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    is_connected: true,
    verified_at: new Date(Date.now() - 10 * 86400 * 1000).toISOString(),
  },
  {
    id: 'soc_ig_01',
    user_id: 'usr_alex_01',
    platform: 'instagram',
    platform_user_id: 'ig_alex_vance',
    handle: '@alexvance_dev',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    is_connected: true,
    verified_at: new Date(Date.now() - 10 * 86400 * 1000).toISOString(),
  },
  {
    id: 'soc_tt_01',
    user_id: 'usr_alex_01',
    platform: 'tiktok',
    platform_user_id: 'tt_alex_quicktech',
    handle: '@quicktech_alex',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    is_connected: true,
    verified_at: new Date(Date.now() - 8 * 86400 * 1000).toISOString(),
  }
];

export const SEED_CAMPAIGNS: Campaign[] = [
  // 1. Websites - Credit Paid
  {
    id: 'cmp_web_01',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'website',
    mode: 'credit_paid',
    action_type: 'view',
    title: 'Developer Documentation & API Gateway Showcase',
    target_url: 'https://example.com/developer-docs',
    required_duration_sec: 30,
    target_quantity: 100,
    completed_quantity: 42,
    cost_per_action: 15,
    escrow_remaining: 870,
    status: 'active',
    created_at: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
  },
  // 2. Websites - 1:1 Reciprocal
  {
    id: 'cmp_web_02',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'website',
    mode: 'reciprocal_1to1',
    action_type: 'view',
    title: 'SaaS Design System Portfolio & Case Study',
    target_url: 'https://example.com/portfolio-case-study',
    required_duration_sec: 45,
    target_quantity: 250,
    completed_quantity: 114,
    cost_per_action: 0,
    escrow_remaining: 0,
    status: 'active',
    created_at: new Date(Date.now() - 5 * 86400 * 1000).toISOString(),
  },
  // 3. YouTube - Credit Paid (Watch + Like)
  {
    id: 'cmp_yt_01',
    creator_id: 'usr_alex_01',
    creator_username: 'alex_creator',
    creator_trust_score: 98,
    platform: 'youtube',
    mode: 'credit_paid',
    action_type: 'watch_like',
    title: 'Full-Stack Next.js 15 App Architecture Breakdown',
    target_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    required_duration_sec: 60,
    target_quantity: 50,
    completed_quantity: 28,
    cost_per_action: 35,
    escrow_remaining: 770,
    status: 'active',
    created_at: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  },
  // 4. YouTube - 1:1 Reciprocal (Watch + Subscribe)
  {
    id: 'cmp_yt_02',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'youtube',
    mode: 'reciprocal_1to1',
    action_type: 'watch_subscribe',
    title: 'React Performance Tuning Guide (60fps Animation Tips)',
    target_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    required_duration_sec: 60,
    target_quantity: 80,
    completed_quantity: 35,
    cost_per_action: 0,
    escrow_remaining: 0,
    status: 'active',
    created_at: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
  },
  // 5. Instagram - Credit Paid (Watch + Like)
  {
    id: 'cmp_ig_01',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'instagram',
    mode: 'credit_paid',
    action_type: 'watch_like',
    title: 'Minimalist Workspace Setup Reel (45s Dwell + Like)',
    target_url: 'https://www.instagram.com/reel/example_reel',
    required_duration_sec: 45,
    target_quantity: 75,
    completed_quantity: 31,
    cost_per_action: 25,
    escrow_remaining: 1100,
    status: 'active',
    created_at: new Date(Date.now() - 1 * 86400 * 1000).toISOString(),
  },
  // 6. Instagram - 1:1 Reciprocal
  {
    id: 'cmp_ig_02',
    creator_id: 'usr_alex_01',
    creator_username: 'alex_creator',
    creator_trust_score: 98,
    platform: 'instagram',
    mode: 'reciprocal_1to1',
    action_type: 'watch_subscribe',
    title: 'Daily UI Micro-Interactions Carousel',
    target_url: 'https://www.instagram.com/p/example_post',
    required_duration_sec: 30,
    target_quantity: 120,
    completed_quantity: 48,
    cost_per_action: 0,
    escrow_remaining: 0,
    status: 'active',
    created_at: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
  },
  // 7. TikTok - Credit Paid (Watch + Like)
  {
    id: 'cmp_tt_01',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'tiktok',
    mode: 'credit_paid',
    action_type: 'watch_like',
    title: 'Top 5 Productivity Chrome Extensions for 2026',
    target_url: 'https://www.tiktok.com/@growthloop/video/7200000000',
    required_duration_sec: 30,
    target_quantity: 60,
    completed_quantity: 21,
    cost_per_action: 20,
    escrow_remaining: 780,
    status: 'active',
    created_at: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  },
  // 8. TikTok - 1:1 Reciprocal
  {
    id: 'cmp_tt_02',
    creator_id: 'usr_sara_02',
    creator_username: 'sara_growth',
    creator_trust_score: 95,
    platform: 'tiktok',
    mode: 'reciprocal_1to1',
    action_type: 'view',
    title: 'Coding ASMR: Clean Architecture in Rust',
    target_url: 'https://www.tiktok.com/@growthloop/video/7300000000',
    required_duration_sec: 30,
    target_quantity: 90,
    completed_quantity: 52,
    cost_per_action: 0,
    escrow_remaining: 0,
    status: 'active',
    created_at: new Date(Date.now() - 4 * 86400 * 1000).toISOString(),
  }
];

export const SEED_CREDIT_LEDGER: CreditLedgerItem[] = [
  {
    id: 'ledg_01',
    user_id: 'usr_alex_01',
    transaction_type: 'welcome_bonus',
    amount: 100,
    balance_after: 100,
    created_at: new Date(Date.now() - 30 * 86400 * 1000).toISOString(),
  },
  {
    id: 'ledg_02',
    user_id: 'usr_alex_01',
    transaction_type: 'referral_reward',
    amount: 50,
    balance_after: 150,
    created_at: new Date(Date.now() - 14 * 86400 * 1000).toISOString(),
  },
  {
    id: 'ledg_03',
    user_id: 'usr_alex_01',
    transaction_type: 'daily_streak',
    amount: 25,
    balance_after: 175,
    created_at: new Date(Date.now() - 1 * 86400 * 1000).toISOString(),
  },
  {
    id: 'ledg_04',
    user_id: 'usr_alex_01',
    transaction_type: 'earn',
    amount: 35,
    balance_after: 210,
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
  }
];

export const SEED_REFERRALS: ReferralItem[] = [
  {
    id: 'ref_01',
    referrer_id: 'usr_alex_01',
    referred_user_id: 'usr_sara_02',
    referred_username: 'sara_growth',
    verified_views_completed: 7,
    status: 'rewarded',
    reward_amount: 50,
    created_at: new Date(Date.now() - 14 * 86400 * 1000).toISOString(),
    rewarded_at: new Date(Date.now() - 13 * 86400 * 1000).toISOString(),
  }
];

export const SEED_SITE_INTEGRATIONS: SiteIntegrations = {
  id: 1,
  google_site_verification_tag: '<meta name="google-site-verification" content="GSC-trafiloop-verify-token-2026-prod" />',
  google_adsense_publisher_id: 'ca-pub-9876543210123456',
  google_adsense_head_script: '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9876543210123456" crossorigin="anonymous"></script>',
  adsense_enabled: true,
  ad_slot_dashboard_banner: '1234567890',
  ad_slot_viewer_sidebar: '9876543210',
  updated_by: 'usr_admin_00',
  updated_at: new Date().toISOString(),
};

export const SEED_FRAUD_REPORTS: FraudReport[] = [
  {
    id: 'rep_01',
    reporter_id: 'usr_alex_01',
    reporter_username: 'alex_creator',
    reported_campaign_id: 'cmp_web_01',
    campaign_title: 'Developer Documentation & API Gateway Showcase',
    reported_user_id: 'usr_sara_02',
    reason_category: 'broken_url',
    description: 'The target documentation page had a 404 header for 15 seconds.',
    evidence_metadata: { http_status: 404, user_agent: 'Mozilla/5.0' },
    status: 'dismissed',
    resolved_by: 'usr_admin_00',
    created_at: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  }
];
