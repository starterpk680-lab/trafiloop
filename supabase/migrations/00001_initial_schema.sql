-- ====================================================================
-- TrafiLoop.org - Step 1: Database Schema & Disposable-Email Triggers
-- ====================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Disposable Email Domains Blocklist Table
CREATE TABLE IF NOT EXISTS public.blocked_email_domains (
    domain TEXT PRIMARY KEY,
    added_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed comprehensive list of disposable email domains
INSERT INTO public.blocked_email_domains (domain) VALUES
('mailinator.com'),
('10minutemail.com'),
('guerrillamail.com'),
('guerrillamailblock.com'),
('yopmail.com'),
('temp-mail.org'),
('tempmail.com'),
('throwawaymail.com'),
('dispostable.com'),
('sharklasers.com'),
('getairmail.com'),
('trashmail.com'),
('maildrop.cc'),
('burnermail.io'),
('fakeinbox.com'),
('inboxkitten.com'),
('mytemp.email'),
('generator.email')
ON CONFLICT (domain) DO NOTHING;

-- 3. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    bio TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    email TEXT NOT NULL,
    canonical_email TEXT UNIQUE,
    website_url TEXT,
    website_domain TEXT,
    website_verified BOOLEAN DEFAULT FALSE,
    website_verification_token TEXT,
    website_verified_at TIMESTAMPTZ,
    website_verification_method TEXT,
    referral_code TEXT UNIQUE NOT NULL,
    referred_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    welcome_bonus_claimed BOOLEAN DEFAULT FALSE,
    trust_score INT DEFAULT 100 CHECK (trust_score >= 0 AND trust_score <= 100),
    streak_count INT DEFAULT 0 CHECK (streak_count >= 0),
    last_streak_at TIMESTAMPTZ,
    ip_hash TEXT,
    device_hash TEXT,
    daily_views_count INT DEFAULT 0 CHECK (daily_views_count >= 0),
    last_view_date DATE,
    daily_quest_claimed_date DATE,
    is_suspended BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Wallets Table
CREATE TABLE IF NOT EXISTS public.wallets (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    coin_balance BIGINT NOT NULL DEFAULT 0 CHECK (coin_balance >= 0),
    escrow_balance BIGINT NOT NULL DEFAULT 0 CHECK (escrow_balance >= 0),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Credit Ledger Table
CREATE TABLE IF NOT EXISTS public.credit_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    campaign_id UUID,
    session_id UUID,
    transaction_type TEXT NOT NULL CHECK (
        transaction_type IN (
            'welcome_bonus',
            'referral_reward',
            'daily_streak',
            'daily_quest',
            'earn',
            'spend',
            'escrow_lock',
            'escrow_refund',
            'clawback'
        )
    ),
    amount BIGINT NOT NULL,
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Referrals Table
CREATE TABLE IF NOT EXISTS public.referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    referred_user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    verified_views_completed INT NOT NULL DEFAULT 0 CHECK (verified_views_completed >= 0),
    status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
        status IN ('pending_verification', 'in_progress', 'rewarded', 'rejected')
    ),
    reward_amount BIGINT NOT NULL DEFAULT 50,
    is_self_referral_flagged BOOLEAN DEFAULT FALSE,
    flag_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    rewarded_at TIMESTAMPTZ
);

-- 7. Social Accounts Table
CREATE TABLE IF NOT EXISTS public.social_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'tiktok')),
    platform_user_id TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar_url TEXT,
    encrypted_token TEXT,
    is_connected BOOLEAN NOT NULL DEFAULT TRUE,
    verified_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_platform UNIQUE (user_id, platform)
);

-- Safe view excluding encrypted_token for client queries
CREATE OR REPLACE VIEW public.safe_social_accounts AS
SELECT 
    id,
    user_id,
    platform,
    platform_user_id,
    handle,
    avatar_url,
    is_connected,
    verified_at
FROM public.social_accounts;

-- 8. Campaigns Table
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('website', 'youtube', 'instagram', 'tiktok')),
    mode TEXT NOT NULL CHECK (mode IN ('reciprocal_1to1', 'credit_paid')),
    action_type TEXT NOT NULL CHECK (action_type IN ('view', 'watch_like', 'watch_subscribe')),
    title TEXT NOT NULL CHECK (char_length(title) >= 3 AND char_length(title) <= 120),
    target_url TEXT NOT NULL,
    required_duration_sec INT NOT NULL CHECK (required_duration_sec >= 15 AND required_duration_sec <= 300),
    target_quantity INT NOT NULL CHECK (target_quantity > 0),
    completed_quantity INT NOT NULL DEFAULT 0 CHECK (completed_quantity >= 0),
    cost_per_action BIGINT NOT NULL DEFAULT 0 CHECK (cost_per_action >= 0),
    escrow_remaining BIGINT NOT NULL DEFAULT 0 CHECK (escrow_remaining >= 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (
        status IN ('active', 'paused', 'completed', 'flagged_under_review')
    ),
    auto_paused_reason TEXT,
    last_quarantined_at TIMESTAMPTZ,
    quarantine_reason TEXT,
    failed_load_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Exchange Sessions Table
CREATE TABLE IF NOT EXISTS public.exchange_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    viewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('website', 'youtube', 'instagram', 'tiktok')),
    session_nonce TEXT UNIQUE NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accumulated_active_sec INT NOT NULL DEFAULT 0 CHECK (accumulated_active_sec >= 0),
    watch_unlocked_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (
        status IN ('in_progress', 'watch_verified', 'completed', 'expired', 'abandoned')
    )
);

-- 10. Fraud Reports Table
CREATE TABLE IF NOT EXISTS public.fraud_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reported_campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reason_category TEXT NOT NULL CHECK (
        reason_category IN (
            'malicious_redirect',
            'frame_busting',
            'broken_link',
            'bot_fake_account',
            'prohibited_content'
        )
    ),
    description TEXT NOT NULL CHECK (char_length(description) >= 10),
    evidence_metadata JSONB DEFAULT '{}'::JSONB,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified_scam', 'dismissed')),
    resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Site Integrations Table (Admin Settings)
CREATE TABLE IF NOT EXISTS public.site_integrations (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    google_site_verification_tag TEXT DEFAULT '',
    google_adsense_publisher_id TEXT DEFAULT '',
    google_adsense_head_script TEXT DEFAULT '',
    adsense_enabled BOOLEAN DEFAULT FALSE,
    ad_slot_dashboard_banner TEXT DEFAULT '',
    ad_slot_viewer_sidebar TEXT DEFAULT '',
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial row
INSERT INTO public.site_integrations (id, adsense_enabled)
VALUES (1, FALSE)
ON CONFLICT (id) DO NOTHING;

-- 12. Admin Audit Logs Table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    target_id TEXT NOT NULL,
    details JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- Indexes for Sub-100ms High-Performance Queries
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_campaigns_status_platform ON public.campaigns(status, platform);
CREATE INDEX IF NOT EXISTS idx_campaigns_creator ON public.campaigns(creator_id);
CREATE INDEX IF NOT EXISTS idx_exchange_sessions_viewer ON public.exchange_sessions(viewer_id, status);
CREATE INDEX IF NOT EXISTS idx_credit_ledger_user ON public.credit_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fraud_reports_campaign ON public.fraud_reports(reported_campaign_id, status);

-- ====================================================================
-- Disposable Email Trigger Function
-- ====================================================================
CREATE OR REPLACE FUNCTION public.check_disposable_email()
RETURNS TRIGGER AS $$
DECLARE
    user_email_domain TEXT;
BEGIN
    user_email_domain := lower(split_part(NEW.email, '@', 2));
    
    IF EXISTS (SELECT 1 FROM public.blocked_email_domains WHERE domain = user_email_domain) THEN
        RAISE EXCEPTION 'Registration blocked: Temporary and disposable email addresses are strictly prohibited on TrafiLoop.org.';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to profiles before insert/update
DROP TRIGGER IF EXISTS trg_check_disposable_email ON public.profiles;
CREATE TRIGGER trg_check_disposable_email
    BEFORE INSERT OR UPDATE OF email ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.check_disposable_email();
