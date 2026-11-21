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

-- 13. Verified Assets Table (Pre-Campaign Ownership Enforcement)
CREATE TABLE IF NOT EXISTS public.verified_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    asset_type TEXT NOT NULL CHECK (asset_type IN ('website', 'youtube', 'instagram', 'tiktok')),
    identifier TEXT NOT NULL,
    verification_token TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified')),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_asset_identifier UNIQUE (user_id, asset_type, identifier)
);

-- 14. Domain Blocklist & Opt-Out Table
CREATE TABLE IF NOT EXISTS public.domain_blocklist (
    domain TEXT PRIMARY KEY,
    reason TEXT,
    requester_email TEXT,
    ip_hash TEXT,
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
-- ====================================================================
-- TrafiLoop.org - Step 1: Avatar Storage Bucket & RLS Policies
-- ====================================================================

-- 1. Create storage bucket for avatars if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    TRUE,
    2097152, -- 2MB max
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = TRUE,
    file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 2. Avatar Storage RLS Policies
-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Public can view avatars
CREATE POLICY "Public Read Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Authenticated verified user can upload ONLY to their own folder: avatars/{user_id}/*
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND (auth.jwt() ->> 'email_confirmed_at') IS NOT NULL
);

-- Users can update/replace their own avatar
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can delete their own avatar
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
);
-- ====================================================================
-- TrafiLoop.org - Step 1: Atomic SECURITY DEFINER RPC Functions
-- ====================================================================

-- 1. Atomic Welcome Bonus Claim (100 Starter Credits)
CREATE OR REPLACE FUNCTION public.claim_welcome_bonus(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_profile public.profiles%ROWTYPE;
    v_wallet public.wallets%ROWTYPE;
    v_bonus_amount CONSTANT BIGINT := 100;
    v_new_balance BIGINT;
BEGIN
    -- Check profile
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'User profile not found');
    END IF;

    IF v_profile.welcome_bonus_claimed THEN
        RETURN jsonb_build_object('success', false, 'error', 'Welcome bonus has already been claimed');
    END IF;

    -- Lock and get wallet
    SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        INSERT INTO public.wallets (user_id, coin_balance, escrow_balance)
        VALUES (p_user_id, 0, 0)
        RETURNING * INTO v_wallet;
    END IF;

    v_new_balance := v_wallet.coin_balance + v_bonus_amount;

    -- Update wallet
    UPDATE public.wallets
    SET coin_balance = v_new_balance,
        updated_at = NOW()
    WHERE user_id = p_user_id;

    -- Mark bonus claimed
    UPDATE public.profiles
    SET welcome_bonus_claimed = TRUE,
        updated_at = NOW()
    WHERE id = p_user_id;

    -- Record in credit ledger
    INSERT INTO public.credit_ledger (
        user_id,
        transaction_type,
        amount,
        balance_after,
        metadata
    ) VALUES (
        p_user_id,
        'welcome_bonus',
        v_bonus_amount,
        v_new_balance,
        jsonb_build_object('reason', 'New User Real-Email Verification Starter Bonus')
    );

    RETURN jsonb_build_object(
        'success', true,
        'bonus_amount', v_bonus_amount,
        'new_balance', v_new_balance
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. Atomic Daily Login Streak Claim
CREATE OR REPLACE FUNCTION public.claim_daily_streak(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_profile public.profiles%ROWTYPE;
    v_wallet public.wallets%ROWTYPE;
    v_streak_count INT;
    v_reward_amount BIGINT;
    v_new_balance BIGINT;
    v_now TIMESTAMPTZ := NOW();
    v_hours_since_last NUMERIC;
BEGIN
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Profile not found');
    END IF;

    -- Calculate hours since last streak
    IF v_profile.last_streak_at IS NOT NULL THEN
        v_hours_since_last := EXTRACT(EPOCH FROM (v_now - v_profile.last_streak_at)) / 3600;
        
        -- Already claimed in the last 20 hours
        IF v_hours_since_last < 20 THEN
            RETURN jsonb_build_object(
                'success', false,
                'error', 'Daily streak already claimed today. Next reward unlocks in ' || 
                         ROUND((20 - v_hours_since_last)::numeric, 1) || ' hours.'
            );
        END IF;

        -- Check if streak broken (> 48 hours)
        IF v_hours_since_last > 48 THEN
            v_streak_count := 1;
        ELSE
            v_streak_count := (v_profile.streak_count % 7) + 1;
        END IF;
    ELSE
        v_streak_count := 1;
    END IF;

    -- Tiered escalating rewards (Day 1: 10, Day 2: 15, Day 3: 20, Day 4: 25, Day 5: 35, Day 6: 50, Day 7: 75)
    CASE v_streak_count
        WHEN 1 THEN v_reward_amount := 10;
        WHEN 2 THEN v_reward_amount := 15;
        WHEN 3 THEN v_reward_amount := 20;
        WHEN 4 THEN v_reward_amount := 25;
        WHEN 5 THEN v_reward_amount := 35;
        WHEN 6 THEN v_reward_amount := 50;
        WHEN 7 THEN v_reward_amount := 75;
        ELSE v_reward_amount := 15;
    END CASE;

    -- Lock wallet
    SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_user_id FOR UPDATE;
    v_new_balance := v_wallet.coin_balance + v_reward_amount;

    UPDATE public.wallets
    SET coin_balance = v_new_balance,
        updated_at = v_now
    WHERE user_id = p_user_id;

    -- Update profile streak
    UPDATE public.profiles
    SET streak_count = v_streak_count,
        last_streak_at = v_now,
        updated_at = v_now
    WHERE id = p_user_id;

    -- Log transaction
    INSERT INTO public.credit_ledger (
        user_id,
        transaction_type,
        amount,
        balance_after,
        metadata
    ) VALUES (
        p_user_id,
        'daily_streak',
        v_reward_amount,
        v_new_balance,
        jsonb_build_object('streak_day', v_streak_count)
    );

    RETURN jsonb_build_object(
        'success', true,
        'streak_day', v_streak_count,
        'reward_amount', v_reward_amount,
        'new_balance', v_new_balance
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3. Atomic Campaign Creation with Coin Escrow Lock
CREATE OR REPLACE FUNCTION public.create_campaign_escrow(
    p_creator_id UUID,
    p_platform TEXT,
    p_mode TEXT,
    p_action_type TEXT,
    p_title TEXT,
    p_target_url TEXT,
    p_required_duration_sec INT,
    p_target_quantity INT,
    p_cost_per_action BIGINT
)
RETURNS JSONB AS $$
DECLARE
    v_wallet public.wallets%ROWTYPE;
    v_total_cost BIGINT := 0;
    v_new_balance BIGINT;
    v_new_escrow BIGINT;
    v_campaign_id UUID;
BEGIN
    -- Validation
    IF p_target_quantity <= 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Target quantity must be greater than 0');
    END IF;

    IF p_required_duration_sec < 15 OR p_required_duration_sec > 300 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Duration must be between 15 and 300 seconds');
    END IF;

    IF p_mode = 'credit_paid' THEN
        IF p_cost_per_action <= 0 THEN
            RETURN jsonb_build_object('success', false, 'error', 'Cost per action must be greater than 0 in Credit-Paid mode');
        END IF;

        v_total_cost := p_cost_per_action * p_target_quantity;

        -- Lock wallet
        SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_creator_id FOR UPDATE;
        IF NOT FOUND OR v_wallet.coin_balance < v_total_cost THEN
            RETURN jsonb_build_object(
                'success', false,
                'error', 'Insufficient credit balance. Required: ' || v_total_cost || ', Available: ' || COALESCE(v_wallet.coin_balance, 0)
            );
        END IF;

        -- Move funds from coin_balance to escrow_balance
        v_new_balance := v_wallet.coin_balance - v_total_cost;
        v_new_escrow := v_wallet.escrow_balance + v_total_cost;

        UPDATE public.wallets
        SET coin_balance = v_new_balance,
            escrow_balance = v_new_escrow,
            updated_at = NOW()
        WHERE user_id = p_creator_id;
    END IF;

    -- Create Campaign
    INSERT INTO public.campaigns (
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        p_creator_id,
        p_platform,
        p_mode,
        p_action_type,
        p_title,
        p_target_url,
        p_required_duration_sec,
        p_target_quantity,
        0,
        CASE WHEN p_mode = 'credit_paid' THEN p_cost_per_action ELSE 0 END,
        v_total_cost,
        'active'
    ) RETURNING id INTO v_campaign_id;

    -- If escrow locked, record in ledger
    IF v_total_cost > 0 THEN
        INSERT INTO public.credit_ledger (
            user_id,
            campaign_id,
            transaction_type,
            amount,
            balance_after,
            metadata
        ) VALUES (
            p_creator_id,
            v_campaign_id,
            'escrow_lock',
            -v_total_cost,
            v_new_balance,
            jsonb_build_object('campaign_id', v_campaign_id, 'quantity', p_target_quantity)
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'campaign_id', v_campaign_id,
        'total_escrow_locked', v_total_cost
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Start Exchange Session with Single Active Viewing Session Lock
CREATE OR REPLACE FUNCTION public.start_exchange_session(
    p_viewer_id UUID,
    p_campaign_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_campaign public.campaigns%ROWTYPE;
    v_session_nonce TEXT;
    v_session_id UUID;
BEGIN
    -- Check campaign
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = p_campaign_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign not found');
    END IF;

    IF v_campaign.status != 'active' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign is not currently active');
    END IF;

    IF v_campaign.creator_id = p_viewer_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Anti-fraud rule: You cannot view or farm your own campaign');
    END IF;

    -- Enforce Single Active Viewing Session Lock: abandon any previous active session
    UPDATE public.exchange_sessions
    SET status = 'abandoned'
    WHERE viewer_id = p_viewer_id AND status = 'in_progress';

    -- Generate single-use cryptographic nonce
    v_session_nonce := encode(gen_random_bytes(24), 'hex');

    -- Create new session
    INSERT INTO public.exchange_sessions (
        viewer_id,
        campaign_id,
        platform,
        session_nonce,
        started_at,
        last_heartbeat_at,
        accumulated_active_sec,
        status
    ) VALUES (
        p_viewer_id,
        p_campaign_id,
        v_campaign.platform,
        v_session_nonce,
        NOW(),
        NOW(),
        0,
        'in_progress'
    ) RETURNING id INTO v_session_id;

    RETURN jsonb_build_object(
        'success', true,
        'session_id', v_session_id,
        'session_nonce', v_session_nonce,
        'required_duration_sec', v_campaign.required_duration_sec,
        'action_type', v_campaign.action_type,
        'platform', v_campaign.platform,
        'target_url', v_campaign.target_url,
        'mode', v_campaign.mode,
        'cost_per_action', v_campaign.cost_per_action
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 5. Heartbeat Exchange Session with Active Dwell Verification
CREATE OR REPLACE FUNCTION public.heartbeat_exchange_session(
    p_session_id UUID,
    p_viewer_id UUID,
    p_elapsed_delta INT
)
RETURNS JSONB AS $$
DECLARE
    v_session public.exchange_sessions%ROWTYPE;
    v_campaign public.campaigns%ROWTYPE;
    v_new_accumulated INT;
    v_now TIMESTAMPTZ := NOW();
    v_seconds_since_last NUMERIC;
BEGIN
    SELECT * INTO v_session FROM public.exchange_sessions
    WHERE id = p_session_id AND viewer_id = p_viewer_id FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Active session not found');
    END IF;

    IF v_session.status != 'in_progress' AND v_session.status != 'watch_verified' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session is no longer in progress');
    END IF;

    -- Check heartbeat timing (maximum delta accepted per 5-second interval is 7s to prevent spoofing)
    v_seconds_since_last := EXTRACT(EPOCH FROM (v_now - v_session.last_heartbeat_at));
    IF v_seconds_since_last > 25 THEN
        -- Abandoned due to disconnected client
        UPDATE public.exchange_sessions SET status = 'abandoned' WHERE id = p_session_id;
        RETURN jsonb_build_object('success', false, 'error', 'Session timed out due to heartbeat inactivity');
    END IF;

    -- Cap delta
    IF p_elapsed_delta > 8 THEN
        p_elapsed_delta := 5;
    END IF;

    v_new_accumulated := v_session.accumulated_active_sec + p_elapsed_delta;

    -- Fetch campaign duration
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = v_session.campaign_id;

    -- Check if watch threshold reached
    IF v_new_accumulated >= v_campaign.required_duration_sec AND v_session.watch_unlocked_at IS NULL THEN
        UPDATE public.exchange_sessions
        SET accumulated_active_sec = v_new_accumulated,
            last_heartbeat_at = v_now,
            watch_unlocked_at = v_now,
            status = 'watch_verified'
        WHERE id = p_session_id;

        RETURN jsonb_build_object(
            'success', true,
            'accumulated_active_sec', v_new_accumulated,
            'watch_unlocked', true,
            'status', 'watch_verified'
        );
    END IF;

    UPDATE public.exchange_sessions
    SET accumulated_active_sec = v_new_accumulated,
        last_heartbeat_at = v_now
    WHERE id = p_session_id;

    RETURN jsonb_build_object(
        'success', true,
        'accumulated_active_sec', v_new_accumulated,
        'watch_unlocked', (v_new_accumulated >= v_campaign.required_duration_sec),
        'status', v_session.status
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6. Atomic Complete Exchange Session & Two-Stage Referral Execution
CREATE OR REPLACE FUNCTION public.complete_exchange_session(
    p_session_id UUID,
    p_viewer_id UUID,
    p_session_nonce TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_session public.exchange_sessions%ROWTYPE;
    v_campaign public.campaigns%ROWTYPE;
    v_viewer_wallet public.wallets%ROWTYPE;
    v_creator_wallet public.wallets%ROWTYPE;
    v_viewer_new_balance BIGINT;
    v_referral public.referrals%ROWTYPE;
    v_referrer_wallet public.wallets%ROWTYPE;
    v_referrer_new_balance BIGINT;
    v_now TIMESTAMPTZ := NOW();
BEGIN
    SELECT * INTO v_session FROM public.exchange_sessions
    WHERE id = p_session_id AND viewer_id = p_viewer_id FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session not found');
    END IF;

    IF v_session.session_nonce != p_session_nonce THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid cryptographic session nonce');
    END IF;

    IF v_session.status = 'completed' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session has already been completed');
    END IF;

    -- Fetch campaign
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = v_session.campaign_id FOR UPDATE;

    -- Verify dwell time condition
    IF v_session.accumulated_active_sec < v_campaign.required_duration_sec THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Dwell-time requirement not satisfied. Accumulated: ' || 
                     v_session.accumulated_active_sec || 's, Required: ' || v_campaign.required_duration_sec || 's'
        );
    END IF;

    -- Handle Credit-Paid Campaign Mode
    IF v_campaign.mode = 'credit_paid' THEN
        -- Lock creator wallet
        SELECT * INTO v_creator_wallet FROM public.wallets WHERE user_id = v_campaign.creator_id FOR UPDATE;
        
        -- Lock viewer wallet
        SELECT * INTO v_viewer_wallet FROM public.wallets WHERE user_id = p_viewer_id FOR UPDATE;
        IF NOT FOUND THEN
            INSERT INTO public.wallets (user_id, coin_balance, escrow_balance)
            VALUES (p_viewer_id, 0, 0)
            RETURNING * INTO v_viewer_wallet;
        END IF;

        -- Transfer from creator escrow to viewer coin_balance
        IF v_creator_wallet.escrow_balance >= v_campaign.cost_per_action THEN
            UPDATE public.wallets
            SET escrow_balance = escrow_balance - v_campaign.cost_per_action,
                updated_at = v_now
            WHERE user_id = v_campaign.creator_id;
        END IF;

        v_viewer_new_balance := v_viewer_wallet.coin_balance + v_campaign.cost_per_action;
        UPDATE public.wallets
        SET coin_balance = v_viewer_new_balance,
            updated_at = v_now
        WHERE user_id = p_viewer_id;

        -- Record ledger for viewer
        INSERT INTO public.credit_ledger (
            user_id,
            campaign_id,
            session_id,
            transaction_type,
            amount,
            balance_after,
            metadata
        ) VALUES (
            p_viewer_id,
            v_campaign.id,
            v_session.id,
            'earn',
            v_campaign.cost_per_action,
            v_viewer_new_balance,
            jsonb_build_object('platform', v_campaign.platform, 'duration_sec', v_session.accumulated_active_sec)
        );

        -- Record spend in ledger for creator
        INSERT INTO public.credit_ledger (
            user_id,
            campaign_id,
            session_id,
            transaction_type,
            amount,
            balance_after,
            metadata
        ) VALUES (
            v_campaign.creator_id,
            v_campaign.id,
            v_session.id,
            'spend',
            -v_campaign.cost_per_action,
            v_creator_wallet.coin_balance,
            jsonb_build_object('viewer_id', p_viewer_id)
        );

        -- Decrement campaign escrow_remaining and check Auto-Pause threshold
        UPDATE public.campaigns
        SET escrow_remaining = GREATEST(0, escrow_remaining - cost_per_action),
            completed_quantity = completed_quantity + 1,
            status = CASE 
                WHEN completed_quantity + 1 >= target_quantity THEN 'completed'
                WHEN escrow_remaining - cost_per_action < cost_per_action THEN 'paused'
                ELSE status 
            END,
            auto_paused_reason = CASE 
                WHEN escrow_remaining - cost_per_action < cost_per_action AND completed_quantity + 1 < target_quantity 
                THEN 'Escrow exhausted: Remaining credits less than cost per view'
                ELSE auto_paused_reason
            END,
            updated_at = v_now
        WHERE id = v_campaign.id;

    ELSE
        -- 1:1 Reciprocal Mode ("Views-for-Views")
        -- Increment completed views without coin deduction
        UPDATE public.campaigns
        SET completed_quantity = completed_quantity + 1,
            status = CASE WHEN completed_quantity + 1 >= target_quantity THEN 'completed' ELSE status END,
            updated_at = v_now
        WHERE id = v_campaign.id;
    END IF;

    -- Mark session completed
    UPDATE public.exchange_sessions
    SET status = 'completed',
        completed_at = v_now
    WHERE id = p_session_id;

    -- Two-Stage Referral Check:
    SELECT * INTO v_referral FROM public.referrals WHERE referred_user_id = p_viewer_id FOR UPDATE;
    IF FOUND AND v_referral.status = 'in_progress' THEN
        UPDATE public.referrals
        SET verified_views_completed = verified_views_completed + 1
        WHERE id = v_referral.id;

        -- Unlocks reward when referred user completes 5 verified views
        IF v_referral.verified_views_completed + 1 >= 5 THEN
            -- Credit Referrer
            SELECT * INTO v_referrer_wallet FROM public.wallets WHERE user_id = v_referral.referrer_id FOR UPDATE;
            v_referrer_new_balance := v_referrer_wallet.coin_balance + v_referral.reward_amount;
            
            UPDATE public.wallets
            SET coin_balance = v_referrer_new_balance
            WHERE user_id = v_referral.referrer_id;

            INSERT INTO public.credit_ledger (
                user_id,
                transaction_type,
                amount,
                balance_after,
                metadata
            ) VALUES (
                v_referral.referrer_id,
                'referral_reward',
                v_referral.reward_amount,
                v_referrer_new_balance,
                jsonb_build_object('referred_user_id', p_viewer_id)
            );

            -- Credit Referred User (Bonus 25)
            v_viewer_new_balance := v_viewer_new_balance + 25;
            UPDATE public.wallets
            SET coin_balance = v_viewer_new_balance
            WHERE user_id = p_viewer_id;

            INSERT INTO public.credit_ledger (
                user_id,
                transaction_type,
                amount,
                balance_after,
                metadata
            ) VALUES (
                p_viewer_id,
                'referral_reward',
                25,
                v_viewer_new_balance,
                jsonb_build_object('reason', 'Referral completion milestone')
            );

            UPDATE public.referrals
            SET status = 'rewarded',
                rewarded_at = v_now
            WHERE id = v_referral.id;
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'payout', CASE WHEN v_campaign.mode = 'credit_paid' THEN v_campaign.cost_per_action ELSE 0 END,
        'mode', v_campaign.mode,
        'completed_quantity', v_campaign.completed_quantity + 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6b. Atomic Complete View Session (With Wall-Clock & Visibility Verification)
CREATE OR REPLACE FUNCTION public.complete_view_session(
    p_session_id UUID,
    p_viewer_id UUID,
    p_session_nonce TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session public.exchange_sessions%ROWTYPE;
    v_campaign public.campaigns%ROWTYPE;
    v_viewer_wallet public.wallets%ROWTYPE;
    v_creator_wallet public.wallets%ROWTYPE;
    v_viewer_new_balance BIGINT;
    v_now TIMESTAMPTZ := NOW();
    v_elapsed_seconds NUMERIC;
BEGIN
    -- 1. Row-lock session to prevent double-spend concurrency
    SELECT * INTO v_session FROM public.exchange_sessions
    WHERE id = p_session_id AND viewer_id = p_viewer_id FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session not found');
    END IF;

    IF v_session.session_nonce != p_session_nonce THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid cryptographic session nonce');
    END IF;

    IF v_session.status = 'completed' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session has already been completed');
    END IF;

    -- 2. Row-lock campaign to avoid budget overruns
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = v_session.campaign_id FOR UPDATE;

    -- 3. Strict Server-Side Anti-Cheat: Validate both wall-clock elapsed time AND accumulated focus seconds
    v_elapsed_seconds := EXTRACT(EPOCH FROM (v_now - v_session.started_at));
    IF v_elapsed_seconds < (v_campaign.required_duration_sec - 1) THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Anti-Cheat: Session completed too fast for required duration.'
        );
    END IF;

    IF v_session.accumulated_active_sec < v_campaign.required_duration_sec THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Dwell-time requirement not satisfied. Accumulated: ' || 
                     v_session.accumulated_active_sec || 's, Required: ' || v_campaign.required_duration_sec || 's'
        );
    END IF;

    -- 4. Credit-Paid Campaign Mode Transfer
    IF v_campaign.mode = 'credit_paid' THEN
        SELECT * INTO v_creator_wallet FROM public.wallets WHERE user_id = v_campaign.creator_id FOR UPDATE;
        SELECT * INTO v_viewer_wallet FROM public.wallets WHERE user_id = p_viewer_id FOR UPDATE;

        IF NOT FOUND THEN
            INSERT INTO public.wallets (user_id, coin_balance, escrow_balance)
            VALUES (p_viewer_id, 0, 0)
            RETURNING * INTO v_viewer_wallet;
        END IF;

        IF v_creator_wallet.escrow_balance >= v_campaign.cost_per_action THEN
            UPDATE public.wallets
            SET escrow_balance = escrow_balance - v_campaign.cost_per_action,
                updated_at = v_now
            WHERE user_id = v_campaign.creator_id;
        END IF;

        v_viewer_new_balance := v_viewer_wallet.coin_balance + v_campaign.cost_per_action;
        UPDATE public.wallets
        SET coin_balance = v_viewer_new_balance,
            updated_at = v_now
        WHERE user_id = p_viewer_id;

        INSERT INTO public.credit_ledger (
            user_id,
            campaign_id,
            session_id,
            transaction_type,
            amount,
            balance_after,
            metadata
        ) VALUES (
            p_viewer_id,
            v_campaign.id,
            v_session.id,
            'earn',
            v_campaign.cost_per_action,
            v_viewer_new_balance,
            jsonb_build_object(
                'platform', v_campaign.platform,
                'mode', v_campaign.mode,
                'duration_sec', v_campaign.required_duration_sec
            )
        );

        -- Update campaign progress and auto-pause if escrow depleted
        UPDATE public.campaigns
        SET completed_quantity = completed_quantity + 1,
            escrow_remaining = GREATEST(0, escrow_remaining - v_campaign.cost_per_action),
            status = CASE 
                WHEN completed_quantity + 1 >= target_quantity THEN 'completed'
                WHEN escrow_remaining - v_campaign.cost_per_action < v_campaign.cost_per_action THEN 'paused'
                ELSE status 
            END,
            auto_paused_reason = CASE
                WHEN escrow_remaining - v_campaign.cost_per_action < v_campaign.cost_per_action 
                     AND completed_quantity + 1 < target_quantity 
                THEN 'Escrow exhausted: Remaining credits less than cost per view'
                ELSE auto_paused_reason
            END,
            updated_at = v_now
        WHERE id = v_campaign.id;
    ELSE
        -- 1:1 Reciprocal mode
        UPDATE public.campaigns
        SET completed_quantity = completed_quantity + 1,
            status = CASE 
                WHEN completed_quantity + 1 >= target_quantity THEN 'completed'
                ELSE status 
            END,
            updated_at = v_now
        WHERE id = v_campaign.id;
    END IF;

    -- Mark session as completed
    UPDATE public.exchange_sessions
    SET status = 'completed',
        completed_at = v_now
    WHERE id = p_session_id;

    RETURN jsonb_build_object(
        'success', true,
        'payout', CASE WHEN v_campaign.mode = 'credit_paid' THEN v_campaign.cost_per_action ELSE 0 END,
        'new_balance', v_viewer_new_balance,
        'mode', v_campaign.mode
    );
END;
$$;


-- 7. Fraud Reporting & Auto-Flag Circuit Breaker
CREATE OR REPLACE FUNCTION public.report_campaign_fraud(
    p_reporter_id UUID,
    p_campaign_id UUID,
    p_reason_category TEXT,
    p_description TEXT,
    p_evidence JSONB DEFAULT '{}'::JSONB
)
RETURNS JSONB AS $$
DECLARE
    v_campaign public.campaigns%ROWTYPE;
    v_report_count INT;
    v_report_id UUID;
BEGIN
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = p_campaign_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign not found');
    END IF;

    -- Check if user already reported this campaign
    IF EXISTS (
        SELECT 1 FROM public.fraud_reports 
        WHERE reporter_id = p_reporter_id AND reported_campaign_id = p_campaign_id
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'You have already submitted a report for this campaign');
    END IF;

    -- Insert report
    INSERT INTO public.fraud_reports (
        reporter_id,
        reported_campaign_id,
        reported_user_id,
        reason_category,
        description,
        evidence_metadata,
        status
    ) VALUES (
        p_reporter_id,
        p_campaign_id,
        v_campaign.creator_id,
        p_reason_category,
        p_description,
        p_evidence,
        'pending'
    ) RETURNING id INTO v_report_id;

    -- Circuit Breaker: Count distinct verified reporters for this campaign
    SELECT COUNT(DISTINCT reporter_id) INTO v_report_count
    FROM public.fraud_reports
    WHERE reported_campaign_id = p_campaign_id;

    -- Auto-flag if 3 or more distinct reports
    IF v_report_count >= 3 THEN
        UPDATE public.campaigns
        SET status = 'flagged_under_review',
            updated_at = NOW()
        WHERE id = p_campaign_id;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'report_id', v_report_id,
        'total_reports', v_report_count,
        'is_auto_flagged', (v_report_count >= 3)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
-- ====================================================================
-- TrafiLoop.org - Step 1: Exhaustive Row Level Security (RLS) Policies
-- ====================================================================

-- Enable RLS on 100% of tables with default-deny posture
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_email_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verified_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domain_blocklist ENABLE ROW LEVEL SECURITY;

-- Helper function: Is caller a verified email user?
CREATE OR REPLACE FUNCTION public.is_email_verified()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (auth.jwt() ->> 'email_confirmed_at') IS NOT NULL;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Helper function: Is caller an admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin';
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- --------------------------------------------------------------------
-- 1. PROFILES POLICIES
-- --------------------------------------------------------------------
-- Anyone can view basic public profile info
CREATE POLICY "Public profiles read"
ON public.profiles FOR SELECT
USING (true);

-- Users can insert their own profile upon signup
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Users can only update their own SAFE fields
CREATE POLICY "Users can update own safe fields"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id AND is_suspended = FALSE)
WITH CHECK (
    auth.uid() = id 
    AND is_suspended = (SELECT is_suspended FROM public.profiles WHERE id = auth.uid())
    AND trust_score = (SELECT trust_score FROM public.profiles WHERE id = auth.uid())
    AND welcome_bonus_claimed = (SELECT welcome_bonus_claimed FROM public.profiles WHERE id = auth.uid())
    AND referral_code = (SELECT referral_code FROM public.profiles WHERE id = auth.uid())
    AND email = (SELECT email FROM public.profiles WHERE id = auth.uid())
);

-- Admin full access to profiles
CREATE POLICY "Admin full manage profiles"
ON public.profiles FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- --------------------------------------------------------------------
-- 2. WALLETS POLICIES (Read-Only to User, Mutations ONLY via Atomic RPCs)
-- --------------------------------------------------------------------
CREATE POLICY "Users can view own wallet"
ON public.wallets FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Disallow client direct insert to wallets"
ON public.wallets FOR INSERT
TO authenticated
WITH CHECK (false);

CREATE POLICY "Disallow client direct update to wallets"
ON public.wallets FOR UPDATE
TO authenticated
USING (false);

CREATE POLICY "Disallow client direct delete to wallets"
ON public.wallets FOR DELETE
TO authenticated
USING (false);

-- --------------------------------------------------------------------
-- 3. CREDIT LEDGER POLICIES (Strictly Append-Only via RPC, User View Only)
-- --------------------------------------------------------------------
CREATE POLICY "Users can view own credit ledger"
ON public.credit_ledger FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Disallow client insert to ledger"
ON public.credit_ledger FOR INSERT
TO authenticated
WITH CHECK (false);

CREATE POLICY "Disallow client update to ledger"
ON public.credit_ledger FOR UPDATE
TO authenticated
USING (false);

CREATE POLICY "Disallow client delete to ledger"
ON public.credit_ledger FOR DELETE
TO authenticated
USING (false);

-- --------------------------------------------------------------------
-- 4. REFERRALS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Users can view their referrals"
ON public.referrals FOR SELECT
TO authenticated
USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

CREATE POLICY "Disallow client direct mutation to referrals"
ON public.referrals FOR INSERT
TO authenticated
WITH CHECK (false);

-- --------------------------------------------------------------------
-- 5. SOCIAL ACCOUNTS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Users can view own social accounts"
ON public.social_accounts FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can disconnect own social accounts"
ON public.social_accounts FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own verified social accounts"
ON public.social_accounts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id AND public.is_email_verified());

-- --------------------------------------------------------------------
-- 6. CAMPAIGNS POLICIES
-- --------------------------------------------------------------------
-- Verified users can view active campaigns where creator != viewer (anti self-farm),
-- OR creator can view their own campaigns anytime.
CREATE POLICY "View active or own campaigns"
ON public.campaigns FOR SELECT
TO authenticated
USING (
    (status = 'active' AND creator_id != auth.uid() AND public.is_email_verified())
    OR creator_id = auth.uid()
    OR public.is_admin()
);

-- Public visitors can view active campaigns for preview/SEO landing
CREATE POLICY "Public visitor read active campaigns preview"
ON public.campaigns FOR SELECT
TO anon
USING (status = 'active');

-- Creator can update status (active <-> paused) only on own unflagged campaigns
CREATE POLICY "Creator can toggle campaign status"
ON public.campaigns FOR UPDATE
TO authenticated
USING (
    creator_id = auth.uid() 
    AND status IN ('active', 'paused')
)
WITH CHECK (
    creator_id = auth.uid() 
    AND status IN ('active', 'paused')
);

-- --------------------------------------------------------------------
-- 7. EXCHANGE SESSIONS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Viewer can view own sessions"
ON public.exchange_sessions FOR SELECT
TO authenticated
USING (viewer_id = auth.uid());

CREATE POLICY "Disallow direct client manipulation of sessions"
ON public.exchange_sessions FOR INSERT
TO authenticated
WITH CHECK (false);

-- --------------------------------------------------------------------
-- 8. FRAUD REPORTS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Reporter can view own fraud reports"
ON public.fraud_reports FOR SELECT
TO authenticated
USING (reporter_id = auth.uid() OR public.is_admin());

CREATE POLICY "Verified user can submit fraud report"
ON public.fraud_reports FOR INSERT
TO authenticated
WITH CHECK (reporter_id = auth.uid() AND public.is_email_verified());

-- --------------------------------------------------------------------
-- 9. SITE INTEGRATIONS POLICIES
-- --------------------------------------------------------------------
-- Public read for meta tag & AdSense rendering
CREATE POLICY "Public can read site integrations"
ON public.site_integrations FOR SELECT
USING (true);

-- Admin only update
CREATE POLICY "Only admin can update site integrations"
ON public.site_integrations FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- --------------------------------------------------------------------
-- 10. ADMIN AUDIT LOGS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Only admin can access audit logs"
ON public.admin_audit_logs FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- --------------------------------------------------------------------
-- 11. BLOCKED EMAIL DOMAINS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Public read blocked email domains"
ON public.blocked_email_domains FOR SELECT
USING (true);

-- --------------------------------------------------------------------
-- 12. VERIFIED ASSETS POLICIES
-- --------------------------------------------------------------------
CREATE POLICY "Users can view own verified assets"
ON public.verified_assets FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own verified assets"
ON public.verified_assets FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own verified assets"
ON public.verified_assets FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own verified assets"
ON public.verified_assets FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admin full manage verified assets"
ON public.verified_assets FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- --------------------------------------------------------------------
-- 13. DOMAIN BLOCKLIST POLICIES (Public Opt-Out)
-- --------------------------------------------------------------------
CREATE POLICY "Public read domain blocklist"
ON public.domain_blocklist FOR SELECT
USING (true);

CREATE POLICY "Public insert domain opt-out"
ON public.domain_blocklist FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admin manage domain blocklist"
ON public.domain_blocklist FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
-- ====================================================================
-- TrafiLoop.org - Step 3: Seed Campaigns including oklaablog.blogspot.com
-- ====================================================================

DO $$
DECLARE
    v_admin_id UUID := '00000000-0000-0000-0000-000000000001'::UUID;
    v_creator_id UUID := '00000000-0000-0000-0000-000000000002'::UUID;
BEGIN
    -- Seed System Creator Profile if not exists
    INSERT INTO public.profiles (
        id,
        username,
        display_name,
        bio,
        avatar_url,
        email,
        referral_code,
        welcome_bonus_claimed,
        trust_score,
        streak_count
    ) VALUES (
        v_creator_id,
        'trafiloop_official',
        'TrafiLoop Verified Creator',
        'Official seed system and verified web traffic partner.',
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
        'verified-creator@trafiloop.org',
        'TRAFIOFFICIAL',
        TRUE,
        100,
        7
    ) ON CONFLICT (id) DO NOTHING;

    -- Seed Creator Wallet with ample escrow
    INSERT INTO public.wallets (user_id, coin_balance, escrow_balance)
    VALUES (v_creator_id, 50000, 25000)
    ON CONFLICT (user_id) DO UPDATE SET
        coin_balance = 50000,
        escrow_balance = 25000;

    -- 1. Primary Required Test Campaign: oklaablog.blogspot.com (Credit-Paid Mode)
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '11111111-1111-1111-1111-111111111111'::UUID,
        v_creator_id,
        'website',
        'credit_paid',
        'view',
        'Oklaa Blog - Tech, Web & Architecture Insights',
        'https://oklaablog.blogspot.com/',
        30,
        500,
        18,
        15,
        7230,
        'active'
    ) ON CONFLICT (id) DO UPDATE SET
        target_url = 'https://oklaablog.blogspot.com/',
        required_duration_sec = 30,
        cost_per_action = 15;

    -- 2. Secondary Test Campaign: oklaablog.blogspot.com (1:1 Reciprocal Mode)
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '11111111-1111-1111-1111-222222222222'::UUID,
        v_creator_id,
        'website',
        'reciprocal_1to1',
        'view',
        'Oklaa Blog - 1:1 Reciprocal Web Traffic Exchange',
        'https://oklaablog.blogspot.com/',
        30,
        250,
        42,
        0,
        0,
        'active'
    ) ON CONFLICT (id) DO UPDATE SET
        target_url = 'https://oklaablog.blogspot.com/',
        required_duration_sec = 30;

    -- 3. YouTube Test Campaign: Watch + Like
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '22222222-2222-2222-2222-111111111111'::UUID,
        v_creator_id,
        'youtube',
        'credit_paid',
        'watch_like',
        'Next.js 15 Masterclass: Building High-Scale Distributed Web Apps',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        45,
        300,
        35,
        25,
        6625,
        'active'
    ) ON CONFLICT (id) DO NOTHING;

    -- 4. YouTube Test Campaign: Watch + Subscribe (1:1 Reciprocal)
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '22222222-2222-2222-2222-222222222222'::UUID,
        v_creator_id,
        'youtube',
        'reciprocal_1to1',
        'watch_subscribe',
        'Tech Pioneers & Engineering Standards Channel',
        'https://www.youtube.com/@trafiloop-official',
        60,
        150,
        61,
        0,
        0,
        'active'
    ) ON CONFLICT (id) DO NOTHING;

    -- 5. Instagram Test Campaign: Watch + Like
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '33333333-3333-3333-3333-111111111111'::UUID,
        v_creator_id,
        'instagram',
        'credit_paid',
        'watch_like',
        'Modern Design Systems & Micro-Interactions Reel',
        'https://www.instagram.com/reel/C8_official_design',
        30,
        400,
        89,
        20,
        6220,
        'active'
    ) ON CONFLICT (id) DO NOTHING;

    -- 6. TikTok Test Campaign: Watch + Like
    INSERT INTO public.campaigns (
        id,
        creator_id,
        platform,
        mode,
        action_type,
        title,
        target_url,
        required_duration_sec,
        target_quantity,
        completed_quantity,
        cost_per_action,
        escrow_remaining,
        status
    ) VALUES (
        '44444444-4444-4444-4444-111111111111'::UUID,
        v_creator_id,
        'tiktok',
        'credit_paid',
        'watch_like',
        'Zero-Latency Web Architecture Tips in 30 Seconds',
        'https://www.tiktok.com/@trafiloop/video/7123456789012345678',
        30,
        200,
        47,
        20,
        3060,
        'active'
    ) ON CONFLICT (id) DO NOTHING;

END $$;
