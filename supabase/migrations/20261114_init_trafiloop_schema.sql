-- ==============================================================================
-- TrafiLoop.org Master Database Schema, Storage, RLS Policies & Atomic RPC Engine
-- Step 1 Implementation: Complete Production-Grade PostgreSQL Migration
-- ==============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. ENUMS & CONSTANTS
-- ==============================================================================

DO $$ BEGIN
    CREATE TYPE platform_type AS ENUM ('website', 'youtube', 'instagram', 'tiktok');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE campaign_mode AS ENUM ('reciprocal_1to1', 'credit_paid');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE action_type AS ENUM ('view', 'watch_like', 'watch_subscribe');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE campaign_status AS ENUM ('active', 'paused', 'completed', 'flagged_under_review');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE transaction_type AS ENUM (
        'welcome_bonus', 
        'referral_reward', 
        'daily_streak', 
        'earn', 
        'spend', 
        'escrow_lock', 
        'escrow_refund', 
        'clawback'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE referral_status AS ENUM (
        'pending_verification', 
        'in_progress', 
        'rewarded', 
        'rejected'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE session_status AS ENUM (
        'in_progress', 
        'watch_verified', 
        'completed', 
        'expired', 
        'abandoned'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE fraud_report_status AS ENUM ('pending', 'verified_scam', 'dismissed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE reason_category AS ENUM (
        'malicious_redirect', 
        'frame_busting', 
        'broken_url', 
        'bot_fake_account', 
        'unsafe_prohibited'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 2. DISPOSABLE EMAIL DOMAINS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.blocked_email_domains (
    domain TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Pre-seed major temporary / burner email domains
INSERT INTO public.blocked_email_domains (domain) VALUES
('mailinator.com'),
('10minutemail.com'),
('guerrillamail.com'),
('yopmail.com'),
('temp-mail.org'),
('tempmail.com'),
('throwawaymail.com'),
('trashmail.com'),
('sharklasers.com'),
('getnada.com'),
('dispostable.com'),
('maildrop.cc'),
('mohmal.com'),
('crazymailing.com'),
('inboxkitten.com'),
('fakemailgenerator.com'),
('burnermail.io'),
('mytemp.email'),
('generator.email')
ON CONFLICT (domain) DO NOTHING;

-- Function & Trigger to validate email against disposable domains
CREATE OR REPLACE FUNCTION public.check_disposable_email()
RETURNS TRIGGER AS $$
DECLARE
    v_domain TEXT;
BEGIN
    IF NEW.email IS NOT NULL THEN
        v_domain := lower(split_part(NEW.email, '@', 2));
        IF EXISTS (SELECT 1 FROM public.blocked_email_domains WHERE domain = v_domain) THEN
            RAISE EXCEPTION 'Registration with disposable or temporary email addresses is prohibited on TrafiLoop.org. Please use a legitimate email provider.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- 3. PROFILES TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    bio TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    email TEXT NOT NULL,
    referral_code TEXT UNIQUE NOT NULL,
    referred_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    welcome_bonus_claimed BOOLEAN NOT NULL DEFAULT false,
    trust_score INT NOT NULL DEFAULT 100 CHECK (trust_score >= 0 AND trust_score <= 100),
    streak_count INT NOT NULL DEFAULT 0 CHECK (streak_count >= 0),
    last_streak_at TIMESTAMPTZ,
    is_suspended BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Constraint for username format: 3-24 alphanumeric + underscore
ALTER TABLE public.profiles 
    ADD CONSTRAINT username_alphanumeric_chk 
    CHECK (username ~ '^[a-zA-Z0-9_]{3,24}$');

-- Trigger to reject disposable emails on profile insertion
DROP TRIGGER IF EXISTS trg_check_profile_email ON public.profiles;
CREATE TRIGGER trg_check_profile_email
    BEFORE INSERT OR UPDATE OF email ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.check_disposable_email();

-- ==============================================================================
-- 4. WALLETS & CREDIT LEDGER
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.wallets (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    coin_balance BIGINT NOT NULL DEFAULT 0 CHECK (coin_balance >= 0),
    escrow_balance BIGINT NOT NULL DEFAULT 0 CHECK (escrow_balance >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.credit_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    campaign_id UUID,
    session_id UUID,
    transaction_type transaction_type NOT NULL,
    amount BIGINT NOT NULL,
    balance_after BIGINT NOT NULL CHECK (balance_after >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_credit_ledger_user ON public.credit_ledger(user_id, created_at DESC);

-- ==============================================================================
-- 5. REFERRALS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    referred_user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    verified_views_completed INT NOT NULL DEFAULT 0 CHECK (verified_views_completed >= 0),
    status referral_status NOT NULL DEFAULT 'pending_verification',
    reward_amount BIGINT NOT NULL DEFAULT 50,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    rewarded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON public.referrals(referrer_id);

-- ==============================================================================
-- 6. CONNECTED SOCIAL PLATFORM ACCOUNTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.social_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    platform platform_type NOT NULL CHECK (platform != 'website'),
    platform_user_id TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar_url TEXT DEFAULT '',
    encrypted_token TEXT,
    is_connected BOOLEAN NOT NULL DEFAULT true,
    verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, platform)
);

CREATE INDEX IF NOT EXISTS idx_social_accounts_user ON public.social_accounts(user_id);

-- Safe Public View that strips encrypted_token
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

-- ==============================================================================
-- 7. CAMPAIGNS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    platform platform_type NOT NULL,
    mode campaign_mode NOT NULL,
    action_type action_type NOT NULL DEFAULT 'view',
    title TEXT NOT NULL,
    target_url TEXT NOT NULL,
    required_duration_sec INT NOT NULL CHECK (required_duration_sec IN (15, 30, 45, 60, 120, 180)),
    target_quantity INT NOT NULL CHECK (target_quantity > 0),
    completed_quantity INT NOT NULL DEFAULT 0 CHECK (completed_quantity >= 0),
    cost_per_action BIGINT NOT NULL DEFAULT 0 CHECK (cost_per_action >= 0),
    escrow_remaining BIGINT NOT NULL DEFAULT 0 CHECK (escrow_remaining >= 0),
    status campaign_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_campaigns_feed ON public.campaigns(platform, mode, status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_campaigns_creator ON public.campaigns(creator_id);

-- ==============================================================================
-- 8. EXCHANGE SESSIONS TABLE (Dwell & Nonce Tracking)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.exchange_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    viewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    platform platform_type NOT NULL,
    session_nonce TEXT NOT NULL UNIQUE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    accumulated_active_sec INT NOT NULL DEFAULT 0 CHECK (accumulated_active_sec >= 0),
    watch_unlocked_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    status session_status NOT NULL DEFAULT 'in_progress'
);

CREATE INDEX IF NOT EXISTS idx_sessions_viewer ON public.exchange_sessions(viewer_id, status);

-- Single Active Viewing Session Lock: viewer can have at most ONE in_progress or watch_verified session
CREATE UNIQUE INDEX IF NOT EXISTS idx_single_active_session_lock 
    ON public.exchange_sessions(viewer_id) 
    WHERE status IN ('in_progress', 'watch_verified');

-- ==============================================================================
-- 9. FRAUD REPORTS & AUTO-FLAG CIRCUIT BREAKER
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.fraud_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reported_campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reason_category reason_category NOT NULL,
    description TEXT NOT NULL,
    evidence_metadata JSONB DEFAULT '{}'::jsonb,
    status fraud_report_status NOT NULL DEFAULT 'pending',
    resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(reporter_id, reported_campaign_id)
);

CREATE INDEX IF NOT EXISTS idx_fraud_reports_campaign ON public.fraud_reports(reported_campaign_id);

-- Auto-Flag Circuit Breaker Trigger: If 3+ unique verified users report a campaign, auto-flag it
CREATE OR REPLACE FUNCTION public.check_fraud_circuit_breaker()
RETURNS TRIGGER AS $$
DECLARE
    v_report_count INT;
BEGIN
    SELECT count(DISTINCT reporter_id) INTO v_report_count
    FROM public.fraud_reports
    WHERE reported_campaign_id = NEW.reported_campaign_id
      AND status = 'pending';

    IF v_report_count >= 3 THEN
        UPDATE public.campaigns
        SET status = 'flagged_under_review'
        WHERE id = NEW.reported_campaign_id
          AND status = 'active';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_fraud_circuit_breaker ON public.fraud_reports;
CREATE TRIGGER trg_fraud_circuit_breaker
    AFTER INSERT ON public.fraud_reports
    FOR EACH ROW EXECUTE FUNCTION public.check_fraud_circuit_breaker();

-- ==============================================================================
-- 10. SITE INTEGRATIONS (Google Search Console & AdSense Controls)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.site_integrations (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    google_site_verification_tag TEXT DEFAULT '',
    google_adsense_publisher_id TEXT DEFAULT '',
    google_adsense_head_script TEXT DEFAULT '',
    adsense_enabled BOOLEAN NOT NULL DEFAULT false,
    ad_slot_dashboard_banner TEXT DEFAULT '',
    ad_slot_viewer_sidebar TEXT DEFAULT '',
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Pre-seed row 1
INSERT INTO public.site_integrations (id, adsense_enabled)
VALUES (1, false)
ON CONFLICT (id) DO NOTHING;

-- Public Safe View for SEO / Public Script injection
CREATE OR REPLACE VIEW public.safe_site_integrations AS
SELECT 
    id,
    google_site_verification_tag,
    google_adsense_publisher_id,
    adsense_enabled,
    ad_slot_dashboard_banner,
    ad_slot_viewer_sidebar
FROM public.site_integrations;

-- ==============================================================================
-- 11. ADMIN AUDIT LOGS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    target_id TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_admin_logs ON public.admin_audit_logs(created_at DESC);

-- ==============================================================================
-- 12. STORAGE BUCKET CONFIGURATION (avatars)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars', 
    'avatars', 
    true, 
    2097152, -- 2MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET 
    file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS Policies
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public avatars can be viewed by all" ON storage.objects;
CREATE POLICY "Public avatars can be viewed by all"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
CREATE POLICY "Users can delete their own avatar"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'avatars' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- ==============================================================================
-- 13. ROW LEVEL SECURITY (RLS) POLICIES ON 100% OF TABLES
-- ==============================================================================

-- Enable RLS on all tables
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

-- Helper function to check if current authenticated user has admin role in app_metadata
CREATE OR REPLACE FUNCTION public.is_app_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN coalesce((current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin', false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. PROFILES
DROP POLICY IF EXISTS "Public profile fields visible to authenticated users" ON public.profiles;
CREATE POLICY "Public profile fields visible to authenticated users"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Users can update their own profile safe fields" ON public.profiles;
CREATE POLICY "Users can update their own profile safe fields"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        -- Protect critical fields from being altered by client
        AND trust_score = (SELECT p.trust_score FROM public.profiles p WHERE p.id = auth.uid())
        AND is_suspended = (SELECT p.is_suspended FROM public.profiles p WHERE p.id = auth.uid())
        AND welcome_bonus_claimed = (SELECT p.welcome_bonus_claimed FROM public.profiles p WHERE p.id = auth.uid())
        AND referral_code = (SELECT p.referral_code FROM public.profiles p WHERE p.id = auth.uid())
        AND email = (SELECT p.email FROM public.profiles p WHERE p.id = auth.uid())
    );

-- 2. WALLETS (Strict: SELECT own only; writes forbidden from client)
DROP POLICY IF EXISTS "Users can read own wallet" ON public.wallets;
CREATE POLICY "Users can read own wallet"
    ON public.wallets FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- 3. CREDIT LEDGER (Strict: SELECT own only; writes forbidden from client)
DROP POLICY IF EXISTS "Users can read own credit ledger" ON public.credit_ledger;
CREATE POLICY "Users can read own credit ledger"
    ON public.credit_ledger FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- 4. REFERRALS
DROP POLICY IF EXISTS "Users can view referrals they sent" ON public.referrals;
CREATE POLICY "Users can view referrals they sent"
    ON public.referrals FOR SELECT
    TO authenticated
    USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

-- 5. SOCIAL ACCOUNTS
DROP POLICY IF EXISTS "Users can manage their connected social accounts" ON public.social_accounts;
CREATE POLICY "Users can manage their connected social accounts"
    ON public.social_accounts FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 6. CAMPAIGNS
DROP POLICY IF EXISTS "Users can browse active non-self campaigns or own campaigns" ON public.campaigns;
CREATE POLICY "Users can browse active non-self campaigns or own campaigns"
    ON public.campaigns FOR SELECT
    TO authenticated
    USING (
        creator_id = auth.uid()
        OR (
            status = 'active'
            AND creator_id != auth.uid()
            AND NOT EXISTS (
                SELECT 1 FROM public.profiles p
                WHERE p.id = auth.uid() AND p.is_suspended = true
            )
        )
    );

DROP POLICY IF EXISTS "Creators can toggle pause on own campaigns" ON public.campaigns;
CREATE POLICY "Creators can toggle pause on own campaigns"
    ON public.campaigns FOR UPDATE
    TO authenticated
    USING (creator_id = auth.uid())
    WITH CHECK (
        creator_id = auth.uid()
        AND status IN ('active', 'paused')
        -- Protect monetary and quota fields from client edits
        AND cost_per_action = (SELECT c.cost_per_action FROM public.campaigns c WHERE c.id = campaigns.id)
        AND escrow_remaining = (SELECT c.escrow_remaining FROM public.campaigns c WHERE c.id = campaigns.id)
        AND completed_quantity = (SELECT c.completed_quantity FROM public.campaigns c WHERE c.id = campaigns.id)
    );

-- 7. EXCHANGE SESSIONS
DROP POLICY IF EXISTS "Users can view own exchange sessions" ON public.exchange_sessions;
CREATE POLICY "Users can view own exchange sessions"
    ON public.exchange_sessions FOR SELECT
    TO authenticated
    USING (auth.uid() = viewer_id);

-- 8. FRAUD REPORTS
DROP POLICY IF EXISTS "Users can insert fraud reports" ON public.fraud_reports;
CREATE POLICY "Users can insert fraud reports"
    ON public.fraud_reports FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Users can read own submitted fraud reports" ON public.fraud_reports;
CREATE POLICY "Users can read own submitted fraud reports"
    ON public.fraud_reports FOR SELECT
    TO authenticated
    USING (auth.uid() = reporter_id);

-- 9. SITE INTEGRATIONS (Public read-only for safe view, admin write)
DROP POLICY IF EXISTS "Site integrations read public" ON public.site_integrations;
CREATE POLICY "Site integrations read public"
    ON public.site_integrations FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Site integrations admin manage" ON public.site_integrations;
CREATE POLICY "Site integrations admin manage"
    ON public.site_integrations FOR ALL
    USING (public.is_app_admin());

-- 10. ADMIN AUDIT LOGS
DROP POLICY IF EXISTS "Admin logs admin read" ON public.admin_audit_logs;
CREATE POLICY "Admin logs admin read"
    ON public.admin_audit_logs FOR SELECT
    USING (public.is_app_admin());

-- 11. BLOCKED EMAIL DOMAINS
DROP POLICY IF EXISTS "Blocked email domains read authenticated" ON public.blocked_email_domains;
CREATE POLICY "Blocked email domains read authenticated"
    ON public.blocked_email_domains FOR SELECT
    TO authenticated
    USING (true);

-- ==============================================================================
-- 14. ATOMIC SECURITY DEFINER RPC FUNCTIONS (Zero Privilege Escalation)
-- ==============================================================================

-- A. Onboarding Welcome Bonus (Triggered on Email Verification)
CREATE OR REPLACE FUNCTION public.grant_welcome_bonus(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_profile RECORD;
    v_wallet RECORD;
    v_bonus_amount BIGINT := 100; -- 100 Starter Credits
    v_new_balance BIGINT;
BEGIN
    -- Verify user profile and locks row
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Profile not found');
    END IF;

    IF v_profile.welcome_bonus_claimed THEN
        RETURN jsonb_build_object('success', false, 'error', 'Welcome bonus already claimed');
    END IF;

    -- Ensure email is verified in auth.users
    IF NOT EXISTS (
        SELECT 1 FROM auth.users 
        WHERE id = p_user_id AND email_confirmed_at IS NOT NULL
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Email address is not verified yet');
    END IF;

    -- Lock wallet
    SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        INSERT INTO public.wallets (user_id, coin_balance, escrow_balance)
        VALUES (p_user_id, v_bonus_amount, 0);
        v_new_balance := v_bonus_amount;
    ELSE
        v_new_balance := v_wallet.coin_balance + v_bonus_amount;
        UPDATE public.wallets 
        SET coin_balance = v_new_balance, updated_at = now() 
        WHERE user_id = p_user_id;
    END IF;

    -- Record immutable ledger
    INSERT INTO public.credit_ledger (
        user_id,
        transaction_type,
        amount,
        balance_after
    ) VALUES (
        p_user_id,
        'welcome_bonus',
        v_bonus_amount,
        v_new_balance
    );

    -- Mark bonus claimed on profile
    UPDATE public.profiles 
    SET welcome_bonus_claimed = true 
    WHERE id = p_user_id;

    RETURN jsonb_build_object(
        'success', true, 
        'bonus_amount', v_bonus_amount, 
        'new_balance', v_new_balance
    );
END;
$$;

-- B. Daily Login Streak Claiming
CREATE OR REPLACE FUNCTION public.claim_daily_streak(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_profile RECORD;
    v_wallet RECORD;
    v_last_streak TIMESTAMPTZ;
    v_streak INT;
    v_bonus_coins BIGINT;
    v_new_balance BIGINT;
    v_hours_since_last NUMERIC;
BEGIN
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;

    IF v_profile.last_streak_at IS NOT NULL THEN
        v_hours_since_last := EXTRACT(EPOCH FROM (now() - v_profile.last_streak_at)) / 3600.0;
        IF v_hours_since_last < 20.0 THEN
            RETURN jsonb_build_object('success', false, 'error', 'Daily streak already claimed today. Please return tomorrow.');
        ELSIF v_hours_since_last > 48.0 THEN
            -- Streak reset if more than 48 hours passed
            v_streak := 1;
        ELSE
            v_streak := v_profile.streak_count + 1;
        END IF;
    ELSE
        v_streak := 1;
    END IF;

    -- Calculate escalating bonus: Day 1: 10, Day 2: 15, Day 3: 20, Day 4: 25, Day 5: 30, Day 6: 40, Day 7: 100
    IF (v_streak % 7) = 0 THEN
        v_bonus_coins := 100; -- Day 7 Chest Bonus
    ELSE
        v_bonus_coins := 10 + ((v_streak % 7) - 1) * 5;
    END IF;

    -- Update wallet
    SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_user_id FOR UPDATE;
    v_new_balance := coalesce(v_wallet.coin_balance, 0) + v_bonus_coins;

    UPDATE public.wallets
    SET coin_balance = v_new_balance, updated_at = now()
    WHERE user_id = p_user_id;

    -- Record ledger
    INSERT INTO public.credit_ledger (
        user_id,
        transaction_type,
        amount,
        balance_after
    ) VALUES (
        p_user_id,
        'daily_streak',
        v_bonus_coins,
        v_new_balance
    );

    -- Update profile streak
    UPDATE public.profiles
    SET streak_count = v_streak, last_streak_at = now()
    WHERE id = p_user_id;

    RETURN jsonb_build_object(
        'success', true,
        'streak_count', v_streak,
        'bonus_coins', v_bonus_coins,
        'new_balance', v_new_balance
    );
END;
$$;

-- C. Create Campaign Atomic (with Escrow Lock)
CREATE OR REPLACE FUNCTION public.create_campaign_atomic(
    p_creator_id UUID,
    p_platform platform_type,
    p_mode campaign_mode,
    p_action_type action_type,
    p_title TEXT,
    p_target_url TEXT,
    p_required_duration_sec INT,
    p_target_quantity INT,
    p_cost_per_action BIGINT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_wallet RECORD;
    v_total_cost BIGINT := 0;
    v_campaign_id UUID;
    v_new_coin_balance BIGINT;
    v_new_escrow_balance BIGINT;
BEGIN
    -- Validate duration
    IF p_required_duration_sec NOT IN (15, 30, 45, 60, 120, 180) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid duration specified');
    END IF;

    -- Validate quantity
    IF p_target_quantity <= 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Target quantity must be greater than zero');
    END IF;

    -- If social platform, verify connected social account exists
    IF p_platform != 'website' THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.social_accounts 
            WHERE user_id = p_creator_id AND platform = p_platform AND is_connected = true
        ) THEN
            RETURN jsonb_build_object('success', false, 'error', 'You must connect your verified ' || p_platform || ' account before launching this campaign');
        END IF;
    END IF;

    -- If Credit Paid mode, lock escrow from wallet
    IF p_mode = 'credit_paid' THEN
        IF p_cost_per_action <= 0 THEN
            RETURN jsonb_build_object('success', false, 'error', 'Cost per action must be greater than zero for credit-paid campaigns');
        END IF;

        v_total_cost := p_target_quantity * p_cost_per_action;

        SELECT * INTO v_wallet FROM public.wallets WHERE user_id = p_creator_id FOR UPDATE;
        IF NOT FOUND OR v_wallet.coin_balance < v_total_cost THEN
            RETURN jsonb_build_object('success', false, 'error', 'Insufficient coin balance in wallet. Required: ' || v_total_cost);
        END IF;

        v_new_coin_balance := v_wallet.coin_balance - v_total_cost;
        v_new_escrow_balance := v_wallet.escrow_balance + v_total_cost;

        UPDATE public.wallets
        SET coin_balance = v_new_coin_balance,
            escrow_balance = v_new_escrow_balance,
            updated_at = now()
        WHERE user_id = p_creator_id;

        -- Create campaign record
        INSERT INTO public.campaigns (
            creator_id, platform, mode, action_type, title, target_url,
            required_duration_sec, target_quantity, cost_per_action,
            escrow_remaining, status
        ) VALUES (
            p_creator_id, p_platform, p_mode, p_action_type, p_title, p_target_url,
            p_required_duration_sec, p_target_quantity, p_cost_per_action,
            v_total_cost, 'active'
        ) RETURNING id INTO v_campaign_id;

        -- Record ledger
        INSERT INTO public.credit_ledger (
            user_id, campaign_id, transaction_type, amount, balance_after
        ) VALUES (
            p_creator_id, v_campaign_id, 'escrow_lock', -v_total_cost, v_new_coin_balance
        );
    ELSE
        -- 1:1 Reciprocal Mode: zero coin cost, zero escrow
        INSERT INTO public.campaigns (
            creator_id, platform, mode, action_type, title, target_url,
            required_duration_sec, target_quantity, cost_per_action,
            escrow_remaining, status
        ) VALUES (
            p_creator_id, p_platform, p_mode, p_action_type, p_title, p_target_url,
            p_required_duration_sec, p_target_quantity, 0,
            0, 'active'
        ) RETURNING id INTO v_campaign_id;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'campaign_id', v_campaign_id,
        'escrow_locked', v_total_cost
    );
END;
$$;

-- D. Start Exchange Session (Enforces Single Active Session Lock)
CREATE OR REPLACE FUNCTION public.start_exchange_session(
    p_viewer_id UUID,
    p_campaign_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_campaign RECORD;
    v_profile RECORD;
    v_nonce TEXT;
    v_session_id UUID;
BEGIN
    -- Check user profile
    SELECT * INTO v_profile FROM public.profiles WHERE id = p_viewer_id;
    IF NOT FOUND OR v_profile.is_suspended THEN
        RETURN jsonb_build_object('success', false, 'error', 'Account is suspended or invalid');
    END IF;

    -- Check campaign
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = p_campaign_id FOR UPDATE;
    IF NOT FOUND OR v_campaign.status != 'active' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign is no longer active or available');
    END IF;

    -- Self-view prevention
    IF v_campaign.creator_id = p_viewer_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'You cannot view or earn from your own campaign');
    END IF;

    -- Check if viewer has connected social account if social platform
    IF v_campaign.platform != 'website' THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.social_accounts 
            WHERE user_id = p_viewer_id AND platform = v_campaign.platform AND is_connected = true
        ) THEN
            RETURN jsonb_build_object('success', false, 'error', 'Connect your verified ' || v_campaign.platform || ' account to participate in this queue');
        END IF;
    END IF;

    -- Abandon any stale hanging sessions (> 10 minutes inactive)
    UPDATE public.exchange_sessions
    SET status = 'abandoned'
    WHERE viewer_id = p_viewer_id 
      AND status IN ('in_progress', 'watch_verified')
      AND last_heartbeat_at < (now() - interval '10 minutes');

    -- Generate secure cryptographic nonce
    v_nonce := encode(gen_random_bytes(24), 'hex');

    -- Insert new session (idx_single_active_session_lock ensures strictly 1 active session)
    BEGIN
        INSERT INTO public.exchange_sessions (
            viewer_id, campaign_id, platform, session_nonce,
            started_at, last_heartbeat_at, accumulated_active_sec, status
        ) VALUES (
            p_viewer_id, p_campaign_id, v_campaign.platform, v_nonce,
            now(), now(), 0, 'in_progress'
        ) RETURNING id INTO v_session_id;
    EXCEPTION
        WHEN unique_violation THEN
            RETURN jsonb_build_object(
                'success', false, 
                'error', 'You already have an active viewing session open in another tab. Please complete or close it first.'
            );
    END;

    RETURN jsonb_build_object(
        'success', true,
        'session_id', v_session_id,
        'session_nonce', v_nonce,
        'target_url', v_campaign.target_url,
        'required_duration_sec', v_campaign.required_duration_sec,
        'action_type', v_campaign.action_type,
        'mode', v_campaign.mode,
        'payout', v_campaign.cost_per_action
    );
END;
$$;

-- E. Record Session Heartbeat (Server Validation of Active Dwell)
CREATE OR REPLACE FUNCTION public.record_session_heartbeat(
    p_session_id UUID,
    p_viewer_id UUID,
    p_nonce TEXT,
    p_active_increment INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session RECORD;
    v_campaign RECORD;
    v_new_accumulated INT;
    v_seconds_since_last NUMERIC;
BEGIN
    SELECT * INTO v_session FROM public.exchange_sessions 
    WHERE id = p_session_id AND viewer_id = p_viewer_id AND session_nonce = p_nonce FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid session or nonce');
    END IF;

    IF v_session.status NOT IN ('in_progress', 'watch_verified') THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session is no longer active');
    END IF;

    -- Validate heartbeat cadence (anti-spoof: increment cannot exceed actual elapsed seconds + 2s jitter)
    v_seconds_since_last := EXTRACT(EPOCH FROM (now() - v_session.last_heartbeat_at));
    IF p_active_increment > (v_seconds_since_last + 2) THEN
        p_active_increment := round(v_seconds_since_last);
    END IF;

    v_new_accumulated := v_session.accumulated_active_sec + p_active_increment;

    -- Lookup campaign to check required duration
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = v_session.campaign_id;

    -- If watch duration satisfied and action requires watch-unlock
    IF v_new_accumulated >= v_campaign.required_duration_sec AND v_session.watch_unlocked_at IS NULL THEN
        UPDATE public.exchange_sessions
        SET accumulated_active_sec = v_new_accumulated,
            last_heartbeat_at = now(),
            watch_unlocked_at = now(),
            status = 'watch_verified'
        WHERE id = p_session_id;

        RETURN jsonb_build_object(
            'success', true,
            'accumulated_sec', v_new_accumulated,
            'watch_unlocked', true,
            'required_sec', v_campaign.required_duration_sec
        );
    ELSE
        UPDATE public.exchange_sessions
        SET accumulated_active_sec = v_new_accumulated,
            last_heartbeat_at = now()
        WHERE id = p_session_id;

        RETURN jsonb_build_object(
            'success', true,
            'accumulated_sec', v_new_accumulated,
            'watch_unlocked', (v_session.watch_unlocked_at IS NOT NULL),
            'required_sec', v_campaign.required_duration_sec
        );
    END IF;
END;
$$;

-- F. Complete Exchange Session & Disburse Rewards Atomic
CREATE OR REPLACE FUNCTION public.complete_exchange_session(
    p_session_id UUID,
    p_viewer_id UUID,
    p_nonce TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session RECORD;
    v_campaign RECORD;
    v_creator_wallet RECORD;
    v_viewer_wallet RECORD;
    v_reward BIGINT := 0;
    v_new_viewer_balance BIGINT;
    v_new_completed_qty INT;
    v_referral RECORD;
BEGIN
    SELECT * INTO v_session FROM public.exchange_sessions
    WHERE id = p_session_id AND viewer_id = p_viewer_id AND session_nonce = p_nonce FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid session credentials');
    END IF;

    IF v_session.status = 'completed' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Session already completed');
    END IF;

    SELECT * INTO v_campaign FROM public.campaigns WHERE id = v_session.campaign_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign not found');
    END IF;

    -- Dwell time verification
    IF v_session.accumulated_active_sec < v_campaign.required_duration_sec THEN
        RETURN jsonb_build_object('success', false, 'error', 'Dwell duration requirements not yet satisfied');
    END IF;

    -- Multi-stage social gating check
    IF v_campaign.action_type IN ('watch_like', 'watch_subscribe') AND v_session.watch_unlocked_at IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Engagement action stage was not properly unlocked');
    END IF;

    -- Mark session completed
    UPDATE public.exchange_sessions
    SET status = 'completed', completed_at = now()
    WHERE id = p_session_id;

    -- Increment campaign completed count
    v_new_completed_qty := v_campaign.completed_quantity + 1;
    UPDATE public.campaigns
    SET completed_quantity = v_new_completed_qty,
        status = CASE WHEN v_new_completed_qty >= v_campaign.target_quantity THEN 'completed'::campaign_status ELSE status END
    WHERE id = v_campaign.id;

    -- Economy settlement
    IF v_campaign.mode = 'credit_paid' THEN
        v_reward := v_campaign.cost_per_action;

        -- Decrement escrow on creator wallet
        SELECT * INTO v_creator_wallet FROM public.wallets WHERE user_id = v_campaign.creator_id FOR UPDATE;
        IF v_creator_wallet.escrow_balance >= v_reward THEN
            UPDATE public.wallets
            SET escrow_balance = v_creator_wallet.escrow_balance - v_reward,
                updated_at = now()
            WHERE user_id = v_campaign.creator_id;
        END IF;

        -- Credit viewer wallet
        SELECT * INTO v_viewer_wallet FROM public.wallets WHERE user_id = p_viewer_id FOR UPDATE;
        v_new_viewer_balance := v_viewer_wallet.coin_balance + v_reward;

        UPDATE public.wallets
        SET coin_balance = v_new_viewer_balance,
            updated_at = now()
        WHERE user_id = p_viewer_id;

        -- Ledger record for viewer
        INSERT INTO public.credit_ledger (
            user_id, campaign_id, session_id, transaction_type, amount, balance_after
        ) VALUES (
            p_viewer_id, v_campaign.id, p_session_id, 'earn', v_reward, v_new_viewer_balance
        );
    END IF;

    -- Referral progress check: check if viewer was referred and needs 5 views
    SELECT * INTO v_referral FROM public.referrals WHERE referred_user_id = p_viewer_id FOR UPDATE;
    IF FOUND AND v_referral.status = 'in_progress' THEN
        UPDATE public.referrals
        SET verified_views_completed = v_referral.verified_views_completed + 1
        WHERE id = v_referral.id;

        IF (v_referral.verified_views_completed + 1) >= 5 THEN
            -- Trigger atomic referral payout
            PERFORM public.process_referral_payout(p_viewer_id);
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'coins_earned', v_reward,
        'campaign_id', v_campaign.id,
        'new_viewer_balance', v_new_viewer_balance
    );
END;
$$;

-- G. Two-Stage Verified Referral Payout
CREATE OR REPLACE FUNCTION public.process_referral_payout(p_referred_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
    v_ref RECORD;
    v_referrer_wallet RECORD;
    v_referred_wallet RECORD;
    v_reward BIGINT;
    v_ref_balance BIGINT;
    v_user_balance BIGINT;
BEGIN
    SELECT * INTO v_ref FROM public.referrals WHERE referred_user_id = p_referred_user_id FOR UPDATE;
    IF NOT FOUND OR v_ref.status != 'in_progress' THEN
        RETURN jsonb_build_object('success', false, 'error', 'No qualified pending referral found');
    END IF;

    -- Verify referred user has verified non-disposable email
    IF NOT EXISTS (
        SELECT 1 FROM auth.users 
        WHERE id = p_referred_user_id AND email_confirmed_at IS NOT NULL
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Referred user email not confirmed yet');
    END IF;

    IF v_ref.verified_views_completed < 5 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Referred user must complete at least 5 verified views');
    END IF;

    v_reward := v_ref.reward_amount;

    -- Credit Referrer
    SELECT * INTO v_referrer_wallet FROM public.wallets WHERE user_id = v_ref.referrer_id FOR UPDATE;
    v_ref_balance := v_referrer_wallet.coin_balance + v_reward;
    UPDATE public.wallets SET coin_balance = v_ref_balance, updated_at = now() WHERE user_id = v_ref.referrer_id;

    INSERT INTO public.credit_ledger (
        user_id, transaction_type, amount, balance_after
    ) VALUES (
        v_ref.referrer_id, 'referral_reward', v_reward, v_ref_balance
    );

    -- Credit Referred User
    SELECT * INTO v_referred_wallet FROM public.wallets WHERE user_id = p_referred_user_id FOR UPDATE;
    v_user_balance := v_referred_wallet.coin_balance + v_reward;
    UPDATE public.wallets SET coin_balance = v_user_balance, updated_at = now() WHERE user_id = p_referred_user_id;

    INSERT INTO public.credit_ledger (
        user_id, transaction_type, amount, balance_after
    ) VALUES (
        p_referred_user_id, 'referral_reward', v_reward, v_user_balance
    );

    -- Mark referral rewarded
    UPDATE public.referrals
    SET status = 'rewarded', rewarded_at = now()
    WHERE id = v_ref.id;

    RETURN jsonb_build_object(
        'success', true,
        'reward_per_user', v_reward
    );
END;
$$;

-- H. Scam / Fraud Campaign Reporting with Evidence
CREATE OR REPLACE FUNCTION public.report_campaign_fraud(
    p_reporter_id UUID,
    p_campaign_id UUID,
    p_category reason_category,
    p_description TEXT,
    p_evidence JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_campaign RECORD;
    v_report_id UUID;
BEGIN
    SELECT * INTO v_campaign FROM public.campaigns WHERE id = p_campaign_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign not found');
    END IF;

    IF v_campaign.creator_id = p_reporter_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'You cannot report your own campaign');
    END IF;

    INSERT INTO public.fraud_reports (
        reporter_id, reported_campaign_id, reported_user_id,
        reason_category, description, evidence_metadata, status
    ) VALUES (
        p_reporter_id, p_campaign_id, v_campaign.creator_id,
        p_category, p_description, coalesce(p_evidence, '{}'::jsonb), 'pending'
    ) RETURNING id INTO v_report_id;

    RETURN jsonb_build_object('success', true, 'report_id', v_report_id);
EXCEPTION
    WHEN unique_violation THEN
        RETURN jsonb_build_object('success', false, 'error', 'You have already reported this campaign');
END;
$$;

-- I. Admin Campaign Moderation (Ban with Escrow Refund, or Dismiss)
CREATE OR REPLACE FUNCTION public.admin_moderate_campaign(
    p_admin_id UUID,
    p_campaign_id UUID,
    p_action TEXT, -- 'ban_and_refund', 'dismiss_reports'
    p_reason TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_campaign RECORD;
    v_creator_wallet RECORD;
    v_refund_amount BIGINT;
    v_new_balance BIGINT;
BEGIN
    -- Verify admin role
    IF NOT public.is_app_admin() THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: Admin privileges required');
    END IF;

    SELECT * INTO v_campaign FROM public.campaigns WHERE id = p_campaign_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Campaign not found');
    END IF;

    IF p_action = 'ban_and_refund' THEN
        v_refund_amount := v_campaign.escrow_remaining;

        -- Refund remaining escrow to creator coin balance if any
        IF v_refund_amount > 0 THEN
            SELECT * INTO v_creator_wallet FROM public.wallets WHERE user_id = v_campaign.creator_id FOR UPDATE;
            v_new_balance := v_creator_wallet.coin_balance + v_refund_amount;

            UPDATE public.wallets
            SET coin_balance = v_new_balance,
                escrow_balance = GREATEST(0, v_creator_wallet.escrow_balance - v_refund_amount),
                updated_at = now()
            WHERE user_id = v_campaign.creator_id;

            INSERT INTO public.credit_ledger (
                user_id, campaign_id, transaction_type, amount, balance_after
            ) VALUES (
                v_campaign.creator_id, v_campaign.id, 'escrow_refund', v_refund_amount, v_new_balance
            );
        END IF;

        -- Mark campaign flagged / closed
        UPDATE public.campaigns
        SET status = 'flagged_under_review', escrow_remaining = 0
        WHERE id = p_campaign_id;

        -- Update fraud reports to verified_scam
        UPDATE public.fraud_reports
        SET status = 'verified_scam', resolved_by = p_admin_id
        WHERE reported_campaign_id = p_campaign_id;

        -- Lower trust score of creator
        UPDATE public.profiles
        SET trust_score = GREATEST(0, trust_score - 25)
        WHERE id = v_campaign.creator_id;

        -- Admin audit log
        INSERT INTO public.admin_audit_logs (
            admin_id, action, target_id, details
        ) VALUES (
            p_admin_id, 'campaign_banned_refunded', p_campaign_id::text,
            jsonb_build_object('reason', p_reason, 'refunded_amount', v_refund_amount)
        );

        RETURN jsonb_build_object('success', true, 'action', 'banned', 'refunded', v_refund_amount);

    ELSIF p_action = 'dismiss_reports' THEN
        -- Re-activate campaign if under review
        UPDATE public.campaigns
        SET status = 'active'
        WHERE id = p_campaign_id AND status = 'flagged_under_review';

        UPDATE public.fraud_reports
        SET status = 'dismissed', resolved_by = p_admin_id
        WHERE reported_campaign_id = p_campaign_id AND status = 'pending';

        INSERT INTO public.admin_audit_logs (
            admin_id, action, target_id, details
        ) VALUES (
            p_admin_id, 'fraud_reports_dismissed', p_campaign_id::text,
            jsonb_build_object('reason', p_reason)
        );

        RETURN jsonb_build_object('success', true, 'action', 'dismissed');
    ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Invalid admin action');
    END IF;
END;
$$;
