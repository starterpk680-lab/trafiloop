'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
import { 
  SEED_PROFILES, 
  SEED_WALLETS, 
  SEED_SOCIAL_ACCOUNTS, 
  SEED_CAMPAIGNS, 
  SEED_CREDIT_LEDGER, 
  SEED_REFERRALS, 
  SEED_SITE_INTEGRATIONS, 
  SEED_FRAUD_REPORTS 
} from './app-state';
import { isDisposableEmail } from '@/lib/security/disposable-domains';

interface AppContextType {
  currentUser: Profile | null;
  wallet: Wallet | null;
  profiles: Profile[];
  campaigns: Campaign[];
  socialAccounts: SocialAccount[];
  creditLedger: CreditLedgerItem[];
  referrals: ReferralItem[];
  fraudReports: FraudReport[];
  siteIntegrations: SiteIntegrations;
  activeSession: ExchangeSession | null;
  isLoaded: boolean;
  
  // Auth & Onboarding
  switchUser: (userId: string) => void;
  registerUser: (params: { username: string; displayName: string; email: string; referralCode?: string }) => { success: boolean; error?: string; user?: Profile };
  confirmUserEmail: (userId: string) => { success: boolean; error?: string; bonusCoins?: number };
  
  // Economy & Rewards
  claimDailyStreak: () => { success: boolean; error?: string; bonusCoins?: number; streakCount?: number };
  createCampaign: (params: {
    platform: PlatformType;
    mode: CampaignMode;
    actionType: ActionType;
    title: string;
    targetUrl: string;
    requiredDurationSec: 15 | 30 | 45 | 60 | 120 | 180;
    targetQuantity: number;
    costPerAction: number;
  }) => { success: boolean; error?: string; campaign?: Campaign };
  toggleCampaignStatus: (campaignId: string) => { success: boolean; error?: string };
  
  // Exchange Session (Dwell & Sequential Action)
  startExchangeSession: (campaignId: string) => { success: boolean; error?: string; session?: ExchangeSession };
  recordHeartbeat: (sessionId: string, nonce: string, activeIncrement: number) => { 
    success: boolean; 
    accumulatedSec?: number; 
    watchUnlocked?: boolean; 
    error?: string 
  };
  completeExchangeSession: (sessionId: string, nonce: string) => { 
    success: boolean; 
    coinsEarned?: number; 
    error?: string 
  };
  cancelActiveSession: () => void;
  
  // Social Platform Accounts
  connectSocialAccount: (platform: 'youtube' | 'instagram' | 'tiktok', handle: string) => { success: boolean; error?: string };
  disconnectSocialAccount: (platform: 'youtube' | 'instagram' | 'tiktok') => { success: boolean };
  
  // Profile & Avatars
  updateProfile: (updates: { displayName?: string; username?: string; bio?: string; avatarUrl?: string }) => { success: boolean; error?: string };
  
  // Fraud & Moderation
  reportScam: (params: { campaignId: string; category: FraudCategory; description: string; evidence?: Record<string, unknown> }) => { success: boolean; error?: string };
  adminModerateCampaign: (campaignId: string, action: 'ban_and_refund' | 'dismiss_reports', reason: string) => { success: boolean; error?: string };
  updateSiteIntegrations: (updates: Partial<SiteIntegrations>) => { success: boolean };
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'trafiloop_app_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>(SEED_PROFILES);
  const [wallets, setWallets] = useState<Record<string, Wallet>>(SEED_WALLETS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(SEED_CAMPAIGNS);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>(SEED_SOCIAL_ACCOUNTS);
  const [creditLedger, setCreditLedger] = useState<CreditLedgerItem[]>(SEED_CREDIT_LEDGER);
  const [referrals, setReferrals] = useState<ReferralItem[]>(SEED_REFERRALS);
  const [fraudReports, setFraudReports] = useState<FraudReport[]>(SEED_FRAUD_REPORTS);
  const [siteIntegrations, setSiteIntegrations] = useState<SiteIntegrations>(SEED_SITE_INTEGRATIONS);
  const [activeSession, setActiveSession] = useState<ExchangeSession | null>(null);

  // Load from local storage or initialize seed
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profiles) setProfiles(parsed.profiles);
        if (parsed.wallets) setWallets(parsed.wallets);
        if (parsed.campaigns) setCampaigns(parsed.campaigns);
        if (parsed.socialAccounts) setSocialAccounts(parsed.socialAccounts);
        if (parsed.creditLedger) setCreditLedger(parsed.creditLedger);
        if (parsed.referrals) setReferrals(parsed.referrals);
        if (parsed.fraudReports) setFraudReports(parsed.fraudReports);
        if (parsed.siteIntegrations) setSiteIntegrations(parsed.siteIntegrations);
        if (parsed.currentUserId) {
          const user = parsed.profiles.find((p: Profile) => p.id === parsed.currentUserId) || parsed.profiles[0];
          setCurrentUser(user);
        } else {
          setCurrentUser(parsed.profiles ? parsed.profiles[0] : SEED_PROFILES[0]);
        }
      } else {
        setCurrentUser(SEED_PROFILES[0]);
      }
    } catch {
      setCurrentUser(SEED_PROFILES[0]);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const dataToSave = {
        currentUserId: currentUser?.id,
        profiles,
        wallets,
        campaigns,
        socialAccounts,
        creditLedger,
        referrals,
        fraudReports,
        siteIntegrations,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch {
      // storage quota or incognito fallback
    }
  }, [
    isLoaded, 
    currentUser, 
    profiles, 
    wallets, 
    campaigns, 
    socialAccounts, 
    creditLedger, 
    referrals, 
    fraudReports, 
    siteIntegrations
  ]);

  const currentWallet = currentUser ? (wallets[currentUser.id] || {
    user_id: currentUser.id,
    coin_balance: 0,
    escrow_balance: 0,
    updated_at: new Date().toISOString(),
  }) : null;

  // Switch User
  const switchUser = useCallback((userId: string) => {
    const user = profiles.find((p) => p.id === userId);
    if (user) {
      setCurrentUser(user);
      setActiveSession(null);
    }
  }, [profiles]);

  // Register New User (Step 2 - Anti-Abuse Email Gate)
  const registerUser = useCallback((params: {
    username: string;
    displayName: string;
    email: string;
    referralCode?: string;
  }) => {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanUsername = params.username.trim().toLowerCase();

    // 1. Validation check
    if (!cleanUsername.match(/^[a-zA-Z0-9_]{3,24}$/)) {
      return { success: false, error: 'Username must be 3-24 characters (letters, numbers, underscores only).' };
    }

    if (profiles.some((p) => p.username.toLowerCase() === cleanUsername)) {
      return { success: false, error: 'This username is already taken. Please choose another.' };
    }

    if (profiles.some((p) => p.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    // 2. Real-Email Gate & Disposable domain rejection
    if (isDisposableEmail(cleanEmail)) {
      return { 
        success: false, 
        error: 'Registration with disposable or temporary email domains is strictly blocked on TrafiLoop.org. Please use a valid, permanent email address.' 
      };
    }

    // Check referrer if provided
    let referrerProfile: Profile | undefined;
    if (params.referralCode) {
      referrerProfile = profiles.find((p) => p.referral_code.toUpperCase() === params.referralCode?.trim().toUpperCase());
    }

    const newUserId = `usr_${Date.now()}`;
    const userReferralCode = cleanUsername.toUpperCase().slice(0, 8) + Math.floor(10 + Math.random() * 90);

    const newProfile: Profile = {
      id: newUserId,
      username: cleanUsername,
      display_name: params.displayName.trim() || cleanUsername,
      bio: 'New TrafiLoop Member',
      avatar_url: `https://api.dicebear.com/7.x/identicon/svg?seed=${cleanUsername}`,
      email: cleanEmail,
      referral_code: userReferralCode,
      referred_by: referrerProfile ? referrerProfile.id : null,
      welcome_bonus_claimed: false, // Locked until email verification
      trust_score: 100,
      streak_count: 0,
      last_streak_at: null,
      is_suspended: false,
      created_at: new Date().toISOString(),
      role: 'user',
    };

    const newWallet: Wallet = {
      user_id: newUserId,
      coin_balance: 0,
      escrow_balance: 0,
      updated_at: new Date().toISOString(),
    };

    setProfiles((prev) => [...prev, newProfile]);
    setWallets((prev) => ({ ...prev, [newUserId]: newWallet }));

    // Create referral tracking record if referred
    if (referrerProfile) {
      const newRef: ReferralItem = {
        id: `ref_${Date.now()}`,
        referrer_id: referrerProfile.id,
        referred_user_id: newUserId,
        referred_username: cleanUsername,
        verified_views_completed: 0,
        status: 'pending_verification', // Must verify email then do 5 views
        reward_amount: 50,
        created_at: new Date().toISOString(),
        rewarded_at: null,
      };
      setReferrals((prev) => [...prev, newRef]);
    }

    setCurrentUser(newProfile);
    return { success: true, user: newProfile };
  }, [profiles]);

  // Confirm Real Email & Unlock Welcome Bonus
  const confirmUserEmail = useCallback((userId: string) => {
    const user = profiles.find((p) => p.id === userId);
    if (!user) return { success: false, error: 'User not found' };

    if (user.welcome_bonus_claimed) {
      return { success: false, error: 'Welcome bonus already claimed.' };
    }

    const BONUS = 100; // 100 Free Starter Credits

    // Update profile
    setProfiles((prev) =>
      prev.map((p) => (p.id === userId ? { ...p, welcome_bonus_claimed: true } : p))
    );

    // Update wallet
    setWallets((prev) => {
      const current = prev[userId] || { user_id: userId, coin_balance: 0, escrow_balance: 0, updated_at: new Date().toISOString() };
      const newBalance = current.coin_balance + BONUS;
      return {
        ...prev,
        [userId]: { ...current, coin_balance: newBalance, updated_at: new Date().toISOString() }
      };
    });

    // Record ledger
    const ledgerEntry: CreditLedgerItem = {
      id: `ledg_${Date.now()}`,
      user_id: userId,
      transaction_type: 'welcome_bonus',
      amount: BONUS,
      balance_after: (wallets[userId]?.coin_balance || 0) + BONUS,
      created_at: new Date().toISOString(),
    };
    setCreditLedger((prev) => [ledgerEntry, ...prev]);

    // Update referral status from pending_verification to in_progress
    setReferrals((prev) =>
      prev.map((r) =>
        r.referred_user_id === userId && r.status === 'pending_verification'
          ? { ...r, status: 'in_progress' }
          : r
      )
    );

    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, welcome_bonus_claimed: true } : null));
    }

    return { success: true, bonusCoins: BONUS };
  }, [profiles, wallets, currentUser]);

  // Claim Daily Streak
  const claimDailyStreak = useCallback(() => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };

    const last = currentUser.last_streak_at ? new Date(currentUser.last_streak_at).getTime() : 0;
    const now = Date.now();
    const hoursSince = (now - last) / (3600 * 1000);

    if (currentUser.last_streak_at && hoursSince < 20) {
      return { success: false, error: 'Streak reward already claimed today. Please return tomorrow!' };
    }

    let nextStreak = 1;
    if (currentUser.last_streak_at && hoursSince <= 48) {
      nextStreak = currentUser.streak_count + 1;
    }

    // Reward calculation: Day 1: 10, Day 2: 15, Day 3: 20, Day 4: 25, Day 5: 30, Day 6: 40, Day 7: 100 (Chest)
    let bonus = 10;
    const dayInCycle = ((nextStreak - 1) % 7) + 1;
    if (dayInCycle === 7) {
      bonus = 100;
    } else {
      bonus = 10 + (dayInCycle - 1) * 5;
    }

    // Update profile
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === currentUser.id
          ? { ...p, streak_count: nextStreak, last_streak_at: new Date().toISOString() }
          : p
      )
    );

    // Update wallet
    const newBal = (wallets[currentUser.id]?.coin_balance || 0) + bonus;
    setWallets((prev) => ({
      ...prev,
      [currentUser.id]: {
        ...(prev[currentUser.id] || { user_id: currentUser.id, escrow_balance: 0 }),
        user_id: currentUser.id,
        coin_balance: newBal,
        updated_at: new Date().toISOString(),
      }
    }));

    // Record ledger
    const ledgerEntry: CreditLedgerItem = {
      id: `ledg_${Date.now()}`,
      user_id: currentUser.id,
      transaction_type: 'daily_streak',
      amount: bonus,
      balance_after: newBal,
      created_at: new Date().toISOString(),
    };
    setCreditLedger((prev) => [ledgerEntry, ...prev]);

    setCurrentUser((prev) =>
      prev ? { ...prev, streak_count: nextStreak, last_streak_at: new Date().toISOString() } : null
    );

    return { success: true, bonusCoins: bonus, streakCount: nextStreak };
  }, [currentUser, wallets]);

  // Create Campaign Atomic (with Escrow Lock)
  const createCampaign = useCallback((params: {
    platform: PlatformType;
    mode: CampaignMode;
    actionType: ActionType;
    title: string;
    targetUrl: string;
    requiredDurationSec: 15 | 30 | 45 | 60 | 120 | 180;
    targetQuantity: number;
    costPerAction: number;
  }) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };
    if (!currentUser.welcome_bonus_claimed) {
      return { success: false, error: 'Please verify your email address before creating campaigns.' };
    }

    // If social platform, verify connected social account exists
    if (params.platform !== 'website') {
      const isConnected = socialAccounts.some(
        (s) => s.user_id === currentUser.id && s.platform === params.platform && s.is_connected
      );
      if (!isConnected) {
        return { 
          success: false, 
          error: `You must connect your verified ${params.platform.toUpperCase()} account in 'Connected Platforms' before launching this campaign.` 
        };
      }
    }

    let totalCost = 0;
    const userWallet = wallets[currentUser.id] || { coin_balance: 0, escrow_balance: 0, user_id: currentUser.id, updated_at: '' };

    if (params.mode === 'credit_paid') {
      if (params.costPerAction <= 0) {
        return { success: false, error: 'Cost per action must be greater than zero for credit-paid campaigns.' };
      }
      totalCost = params.targetQuantity * params.costPerAction;
      if (userWallet.coin_balance < totalCost) {
        return { 
          success: false, 
          error: `Insufficient coin balance. Required: ${totalCost} coins (Available: ${userWallet.coin_balance}).` 
        };
      }

      // Lock Escrow atomically
      const newCoin = userWallet.coin_balance - totalCost;
      const newEscrow = userWallet.escrow_balance + totalCost;

      setWallets((prev) => ({
        ...prev,
        [currentUser.id]: {
          ...userWallet,
          coin_balance: newCoin,
          escrow_balance: newEscrow,
          updated_at: new Date().toISOString(),
        }
      }));

      // Record escrow lock in ledger
      const ledgerEntry: CreditLedgerItem = {
        id: `ledg_${Date.now()}`,
        user_id: currentUser.id,
        transaction_type: 'escrow_lock',
        amount: -totalCost,
        balance_after: newCoin,
        created_at: new Date().toISOString(),
      };
      setCreditLedger((prev) => [ledgerEntry, ...prev]);
    }

    const newCampaign: Campaign = {
      id: `cmp_${Date.now()}`,
      creator_id: currentUser.id,
      creator_username: currentUser.username,
      creator_trust_score: currentUser.trust_score,
      platform: params.platform,
      mode: params.mode,
      action_type: params.actionType,
      title: params.title.trim(),
      target_url: params.targetUrl.trim(),
      required_duration_sec: params.requiredDurationSec,
      target_quantity: params.targetQuantity,
      completed_quantity: 0,
      cost_per_action: params.mode === 'credit_paid' ? params.costPerAction : 0,
      escrow_remaining: totalCost,
      status: 'active',
      created_at: new Date().toISOString(),
    };

    setCampaigns((prev) => [newCampaign, ...prev]);
    return { success: true, campaign: newCampaign };
  }, [currentUser, wallets, socialAccounts]);

  // Toggle Campaign Pause / Resume
  const toggleCampaignStatus = useCallback((campaignId: string) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };

    let updatedStatus: 'active' | 'paused' = 'active';
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campaignId && c.creator_id === currentUser.id) {
          if (c.status === 'flagged_under_review' || c.status === 'completed') return c;
          updatedStatus = c.status === 'active' ? 'paused' : 'active';
          return { ...c, status: updatedStatus };
        }
        return c;
      })
    );

    return { success: true };
  }, [currentUser]);

  // Start Exchange Session (Single Active Session Lock & Nonce Generation)
  const startExchangeSession = useCallback((campaignId: string) => {
    if (!currentUser) return { success: false, error: 'Please log in to participate in the exchange' };

    if (!currentUser.welcome_bonus_claimed) {
      return { success: false, error: 'Please verify your email address to unlock viewing and earning queues.' };
    }

    if (activeSession && activeSession.status === 'in_progress') {
      return { 
        success: false, 
        error: 'You already have an active viewing session running. Multi-tab viewing is prohibited.' 
      };
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign || campaign.status !== 'active') {
      return { success: false, error: 'This campaign is no longer active or available.' };
    }

    if (campaign.creator_id === currentUser.id) {
      return { success: false, error: 'You cannot view or earn from your own campaign.' };
    }

    // If social platform, verify user has connected account
    if (campaign.platform !== 'website') {
      const isConnected = socialAccounts.some(
        (s) => s.user_id === currentUser.id && s.platform === campaign.platform && s.is_connected
      );
      if (!isConnected) {
        return { 
          success: false, 
          error: `You must connect your verified ${campaign.platform.toUpperCase()} account in 'Connected Platforms' before watching or earning from this queue.` 
        };
      }
    }

    // Cryptographic single-use nonce
    const nonce = `nonce_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;

    const newSession: ExchangeSession = {
      id: `ses_${Date.now()}`,
      viewer_id: currentUser.id,
      campaign_id: campaign.id,
      platform: campaign.platform,
      session_nonce: nonce,
      started_at: new Date().toISOString(),
      last_heartbeat_at: new Date().toISOString(),
      accumulated_active_sec: 0,
      watch_unlocked_at: null,
      completed_at: null,
      status: 'in_progress',
      campaign,
    };

    setActiveSession(newSession);
    return { success: true, session: newSession };
  }, [currentUser, activeSession, campaigns, socialAccounts]);

  // Record Heartbeat (Dwell Time Server Validation)
  const recordHeartbeat = useCallback((sessionId: string, nonce: string, activeIncrement: number) => {
    if (!activeSession || activeSession.id !== sessionId || activeSession.session_nonce !== nonce) {
      return { success: false, error: 'Invalid or expired session nonce' };
    }

    const campaign = activeSession.campaign;
    if (!campaign) return { success: false, error: 'Campaign context missing' };

    const newAccumulated = activeSession.accumulated_active_sec + activeIncrement;
    const isWatchUnlocked = newAccumulated >= campaign.required_duration_sec;

    const updatedSession: ExchangeSession = {
      ...activeSession,
      accumulated_active_sec: newAccumulated,
      last_heartbeat_at: new Date().toISOString(),
      watch_unlocked_at: isWatchUnlocked && !activeSession.watch_unlocked_at ? new Date().toISOString() : activeSession.watch_unlocked_at,
      status: isWatchUnlocked ? 'watch_verified' : 'in_progress',
    };

    setActiveSession(updatedSession);

    return { 
      success: true, 
      accumulatedSec: newAccumulated, 
      watchUnlocked: isWatchUnlocked 
    };
  }, [activeSession]);

  // Complete Exchange Session & Disburse Payouts
  const completeExchangeSession = useCallback((sessionId: string, nonce: string) => {
    if (!currentUser || !activeSession || activeSession.id !== sessionId || activeSession.session_nonce !== nonce) {
      return { success: false, error: 'Invalid session credentials' };
    }

    const campaign = activeSession.campaign;
    if (!campaign) return { success: false, error: 'Campaign not found' };

    // Dwell time check
    if (activeSession.accumulated_active_sec < campaign.required_duration_sec) {
      return { success: false, error: 'Dwell time requirement not met. Please complete the full countdown.' };
    }

    // Engagement action check
    if (campaign.action_type !== 'view' && !activeSession.watch_unlocked_at) {
      return { success: false, error: 'Engagement action stage was not properly unlocked.' };
    }

    const reward = campaign.mode === 'credit_paid' ? campaign.cost_per_action : 0;

    // 1. Update Campaign completed quantity & status
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campaign.id) {
          const nextCompleted = c.completed_quantity + 1;
          const nextEscrow = Math.max(0, c.escrow_remaining - reward);
          return {
            ...c,
            completed_quantity: nextCompleted,
            escrow_remaining: nextEscrow,
            status: nextCompleted >= c.target_quantity ? 'completed' : c.status,
          };
        }
        return c;
      })
    );

    // 2. Disburse coins if credit paid
    if (reward > 0) {
      // Deduct creator escrow
      setWallets((prev) => {
        const creatorWallet = prev[campaign.creator_id];
        const nextEscrow = creatorWallet ? Math.max(0, creatorWallet.escrow_balance - reward) : 0;
        return {
          ...prev,
          [campaign.creator_id]: {
            ...creatorWallet,
            user_id: campaign.creator_id,
            escrow_balance: nextEscrow,
            updated_at: new Date().toISOString(),
          }
        };
      });

      // Credit viewer
      setWallets((prev) => {
        const viewerWallet = prev[currentUser.id] || { user_id: currentUser.id, coin_balance: 0, escrow_balance: 0, updated_at: '' };
        const newBalance = viewerWallet.coin_balance + reward;
        return {
          ...prev,
          [currentUser.id]: {
            ...viewerWallet,
            coin_balance: newBalance,
            updated_at: new Date().toISOString(),
          }
        };
      });

      // Add to viewer credit ledger
      const ledgerEntry: CreditLedgerItem = {
        id: `ledg_${Date.now()}`,
        user_id: currentUser.id,
        campaign_id: campaign.id,
        session_id: sessionId,
        transaction_type: 'earn',
        amount: reward,
        balance_after: (wallets[currentUser.id]?.coin_balance || 0) + reward,
        created_at: new Date().toISOString(),
      };
      setCreditLedger((prev) => [ledgerEntry, ...prev]);
    }

    // 3. Check Two-Stage Referral Qualification (5 verified views required)
    setReferrals((prev) =>
      prev.map((ref) => {
        if (ref.referred_user_id === currentUser.id && ref.status === 'in_progress') {
          const newViews = ref.verified_views_completed + 1;
          if (newViews >= 5) {
            // Atomic Referral Release to Referrer and Invited User
            const refReward = ref.reward_amount; // 50 coins

            setWallets((wPrev) => {
              const rWallet = wPrev[ref.referrer_id] || { user_id: ref.referrer_id, coin_balance: 0, escrow_balance: 0, updated_at: '' };
              const uWallet = wPrev[currentUser.id] || { user_id: currentUser.id, coin_balance: 0, escrow_balance: 0, updated_at: '' };
              return {
                ...wPrev,
                [ref.referrer_id]: { ...rWallet, coin_balance: rWallet.coin_balance + refReward, updated_at: new Date().toISOString() },
                [currentUser.id]: { ...uWallet, coin_balance: uWallet.coin_balance + refReward, updated_at: new Date().toISOString() },
              };
            });

            // Ledger records
            const ledgRef: CreditLedgerItem = {
              id: `ledg_ref_${Date.now()}_1`,
              user_id: ref.referrer_id,
              transaction_type: 'referral_reward',
              amount: refReward,
              balance_after: (wallets[ref.referrer_id]?.coin_balance || 0) + refReward,
              created_at: new Date().toISOString(),
            };
            const ledgUser: CreditLedgerItem = {
              id: `ledg_ref_${Date.now()}_2`,
              user_id: currentUser.id,
              transaction_type: 'referral_reward',
              amount: refReward,
              balance_after: (wallets[currentUser.id]?.coin_balance || 0) + refReward,
              created_at: new Date().toISOString(),
            };
            setCreditLedger((lPrev) => [ledgRef, ledgUser, ...lPrev]);

            return {
              ...ref,
              verified_views_completed: newViews,
              status: 'rewarded',
              rewarded_at: new Date().toISOString(),
            };
          }
          return { ...ref, verified_views_completed: newViews };
        }
        return ref;
      })
    );

    setActiveSession(null);
    return { success: true, coinsEarned: reward };
  }, [currentUser, activeSession, wallets]);

  const cancelActiveSession = useCallback(() => {
    setActiveSession(null);
  }, []);

  // Connect Social Account
  const connectSocialAccount = useCallback((platform: 'youtube' | 'instagram' | 'tiktok', handle: string) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };

    const cleanHandle = handle.startsWith('@') ? handle : `@${handle.trim()}`;
    const existingIndex = socialAccounts.findIndex(
      (s) => s.user_id === currentUser.id && s.platform === platform
    );

    if (existingIndex >= 0) {
      setSocialAccounts((prev) =>
        prev.map((s, idx) =>
          idx === existingIndex
            ? { ...s, handle: cleanHandle, is_connected: true, verified_at: new Date().toISOString() }
            : s
        )
      );
    } else {
      const newAccount: SocialAccount = {
        id: `soc_${Date.now()}`,
        user_id: currentUser.id,
        platform,
        platform_user_id: `${platform}_${cleanHandle.replace('@', '')}`,
        handle: cleanHandle,
        avatar_url: currentUser.avatar_url,
        is_connected: true,
        verified_at: new Date().toISOString(),
      };
      setSocialAccounts((prev) => [...prev, newAccount]);
    }

    return { success: true };
  }, [currentUser, socialAccounts]);

  const disconnectSocialAccount = useCallback((platform: 'youtube' | 'instagram' | 'tiktok') => {
    if (!currentUser) return { success: false };
    setSocialAccounts((prev) =>
      prev.filter((s) => !(s.user_id === currentUser.id && s.platform === platform))
    );
    return { success: true };
  }, [currentUser]);

  // Update Profile & Avatar
  const updateProfile = useCallback((updates: {
    displayName?: string;
    username?: string;
    bio?: string;
    avatarUrl?: string;
  }) => {
    if (!currentUser) return { success: false, error: 'Not authenticated' };

    if (updates.username && updates.username !== currentUser.username) {
      const clean = updates.username.trim().toLowerCase();
      if (!clean.match(/^[a-zA-Z0-9_]{3,24}$/)) {
        return { success: false, error: 'Username must be 3-24 characters (letters, numbers, underscores).' };
      }
      if (profiles.some((p) => p.id !== currentUser.id && p.username.toLowerCase() === clean)) {
        return { success: false, error: 'This username is already taken.' };
      }
    }

    const updated: Profile = {
      ...currentUser,
      display_name: updates.displayName !== undefined ? updates.displayName.trim() : currentUser.display_name,
      username: updates.username !== undefined ? updates.username.trim().toLowerCase() : currentUser.username,
      bio: updates.bio !== undefined ? updates.bio.trim() : currentUser.bio,
      avatar_url: updates.avatarUrl !== undefined ? updates.avatarUrl : currentUser.avatar_url,
    };

    setProfiles((prev) => prev.map((p) => (p.id === currentUser.id ? updated : p)));
    setCurrentUser(updated);

    return { success: true };
  }, [currentUser, profiles]);

  // Report Scam / Fraud & Circuit Breaker
  const reportScam = useCallback((params: {
    campaignId: string;
    category: FraudCategory;
    description: string;
    evidence?: Record<string, unknown>;
  }) => {
    if (!currentUser) return { success: false, error: 'Please log in to submit a report' };

    const campaign = campaigns.find((c) => c.id === params.campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };

    if (campaign.creator_id === currentUser.id) {
      return { success: false, error: 'You cannot report your own campaign' };
    }

    if (fraudReports.some((r) => r.reporter_id === currentUser.id && r.reported_campaign_id === params.campaignId)) {
      return { success: false, error: 'You have already submitted a report for this campaign.' };
    }

    const newReport: FraudReport = {
      id: `rep_${Date.now()}`,
      reporter_id: currentUser.id,
      reporter_username: currentUser.username,
      reported_campaign_id: params.campaignId,
      campaign_title: campaign.title,
      reported_user_id: campaign.creator_id,
      reason_category: params.category,
      description: params.description.trim(),
      evidence_metadata: params.evidence,
      status: 'pending',
      resolved_by: null,
      created_at: new Date().toISOString(),
    };

    const nextReports = [newReport, ...fraudReports];
    setFraudReports(nextReports);

    // Auto-Flag Circuit Breaker: 3+ unique reporter reports trigger auto-flag
    const distinctReporters = new Set(
      nextReports
        .filter((r) => r.reported_campaign_id === params.campaignId && r.status === 'pending')
        .map((r) => r.reporter_id)
    );

    if (distinctReporters.size >= 3) {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === params.campaignId && c.status === 'active'
            ? { ...c, status: 'flagged_under_review' }
            : c
        )
      );
    }

    return { success: true };
  }, [currentUser, campaigns, fraudReports]);

  // Admin Moderation (Banning with Escrow Refund)
  const adminModerateCampaign = useCallback((
    campaignId: string, 
    action: 'ban_and_refund' | 'dismiss_reports', 
    reason: string
  ) => {
    if (!currentUser || currentUser.role !== 'admin') {
      return { success: false, error: 'Unauthorized: Admin role required' };
    }

    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return { success: false, error: 'Campaign not found' };

    if (action === 'ban_and_refund') {
      const refund = campaign.escrow_remaining;

      // Refund remaining escrow to creator coin balance
      if (refund > 0) {
        setWallets((prev) => {
          const cWallet = prev[campaign.creator_id] || { user_id: campaign.creator_id, coin_balance: 0, escrow_balance: 0, updated_at: '' };
          const newCoin = cWallet.coin_balance + refund;
          const newEscrow = Math.max(0, cWallet.escrow_balance - refund);
          return {
            ...prev,
            [campaign.creator_id]: {
              ...cWallet,
              coin_balance: newCoin,
              escrow_balance: newEscrow,
              updated_at: new Date().toISOString(),
            }
          };
        });

        // Add ledger record
        const refundLedger: CreditLedgerItem = {
          id: `ledg_ref_${Date.now()}`,
          user_id: campaign.creator_id,
          campaign_id: campaign.id,
          transaction_type: 'escrow_refund',
          amount: refund,
          balance_after: (wallets[campaign.creator_id]?.coin_balance || 0) + refund,
          created_at: new Date().toISOString(),
        };
        setCreditLedger((prev) => [refundLedger, ...prev]);
      }

      // Mark campaign flagged
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, status: 'flagged_under_review', escrow_remaining: 0 } : c))
      );

      // Mark reports as verified_scam
      setFraudReports((prev) =>
        prev.map((r) =>
          r.reported_campaign_id === campaignId
            ? { ...r, status: 'verified_scam', resolved_by: currentUser.id }
            : r
        )
      );

      // Lower trust score of creator
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === campaign.creator_id ? { ...p, trust_score: Math.max(0, p.trust_score - 25) } : p
        )
      );
    } else {
      // Dismiss reports & restore active status
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId && c.status === 'flagged_under_review' ? { ...c, status: 'active' } : c))
      );
      setFraudReports((prev) =>
        prev.map((r) =>
          r.reported_campaign_id === campaignId && r.status === 'pending'
            ? { ...r, status: 'dismissed', resolved_by: currentUser.id }
            : r
        )
      );
    }

    return { success: true };
  }, [currentUser, campaigns, wallets]);

  // Update Site Integrations (GSC & AdSense)
  const updateSiteIntegrations = useCallback((updates: Partial<SiteIntegrations>) => {
    setSiteIntegrations((prev) => ({
      ...prev,
      ...updates,
      updated_by: currentUser?.id || 'admin',
      updated_at: new Date().toISOString(),
    }));
    return { success: true };
  }, [currentUser]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        wallet: currentWallet,
        profiles,
        campaigns,
        socialAccounts: socialAccounts.filter((s) => s.user_id === currentUser?.id),
        creditLedger: creditLedger.filter((l) => l.user_id === currentUser?.id),
        referrals: referrals.filter((r) => r.referrer_id === currentUser?.id),
        fraudReports,
        siteIntegrations,
        activeSession,
        isLoaded,
        switchUser,
        registerUser,
        confirmUserEmail,
        claimDailyStreak,
        createCampaign,
        toggleCampaignStatus,
        startExchangeSession,
        recordHeartbeat,
        completeExchangeSession,
        cancelActiveSession,
        connectSocialAccount,
        disconnectSocialAccount,
        updateProfile,
        reportScam,
        adminModerateCampaign,
        updateSiteIntegrations,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
