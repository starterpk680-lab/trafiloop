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
