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
