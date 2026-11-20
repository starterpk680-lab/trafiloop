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
