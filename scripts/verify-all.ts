import { db } from '../src/lib/db';
import { isDisposableEmail } from '../src/lib/disposable-emails';
import { cleanGscToken } from '../src/lib/utils';
import { normalizeEmail } from '../src/lib/email-normalization';
import { APP_CONFIG } from '../src/lib/constants';
import { sanitizeTargetUrl } from '../src/lib/url-sanitizer';
import { isUrlAllowedForRegisteredWebsite } from '../src/lib/domain-validator';

async function runTests() {
  console.log('====================================================');
  console.log('TrafiLoop.org - Comprehensive Verification Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, extra?: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} ${extra ? '- ' + extra : ''}`);
      failed++;
    }
  }

  // TEST 1: Disposable Email Gate
  console.log('--- 1. Testing Disposable Email Gate ---');
  assert(isDisposableEmail('test@mailinator.com') === true, 'Mailinator blocked');
  assert(isDisposableEmail('temp@10minutemail.com') === true, '10MinuteMail blocked');
  assert(isDisposableEmail('burner@yopmail.com') === true, 'Yopmail blocked');
  assert(isDisposableEmail('trash@sharklasers.com') === true, 'Sharklasers blocked');
  assert(isDisposableEmail('bot@minuteinbox.com') === true, 'MinuteInbox blocked');
  assert(isDisposableEmail('bot@fakemail.net') === true, 'FakeMail blocked');
  assert(isDisposableEmail('bot@temp-mail.org') === true, 'Temp-Mail blocked');
  assert(isDisposableEmail('bot@fexpost.com') === true, 'Fexpost blocked');
  assert(isDisposableEmail('bot@mailto.plus') === true, 'Mailto.plus blocked');
  assert(isDisposableEmail('creator@gmail.com') === false, 'Gmail allowed');
  assert(isDisposableEmail('team@trafiloop.org') === false, 'Company domain allowed');

  // TEST 2: Seed Campaigns & Primary Test Target (oklaablog.blogspot.com)
  console.log('\n--- 2. Testing Seed Campaigns & oklaablog.blogspot.com ---');
  const campaigns = db.getCampaigns();
  const oklCredit = campaigns.find(
    (c) => c.target_url === 'https://oklaablog.blogspot.com/' && c.mode === 'credit_paid'
  );
  const oklReciprocal = campaigns.find(
    (c) => c.target_url === 'https://oklaablog.blogspot.com/' && c.mode === 'reciprocal_1to1'
  );

  assert(!!oklCredit, 'Credit-Paid campaign for oklaablog.blogspot.com exists in seed pool');
  assert(oklCredit?.required_duration_sec === 30, 'oklaablog.blogspot.com mandatory dwell time is 30s');
  assert(oklCredit?.cost_per_action === 15, 'oklaablog.blogspot.com payout is 15 credits');
  assert(!!oklReciprocal, '1:1 Reciprocal campaign for oklaablog.blogspot.com exists in seed pool');

  // TEST 3: User Creation & Atomic Welcome Bonus (100 Credits)
  console.log('\n--- 3. Testing Atomic Welcome Bonus (100 Credits) ---');
  const testUserId = 'test-user-' + Date.now();
  const testProfile = {
    id: testUserId,
    username: 'test_creator_' + Math.floor(Math.random() * 1000),
    display_name: 'Test Creator',
    bio: 'Test Bio',
    avatar_url: '',
    email: `valid.${Date.now()}@gmail.com`,
    email_verified: false,
    referral_code: 'REF' + Math.floor(Math.random() * 10000),
    referred_by: null,
    welcome_bonus_claimed: false,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    website_domain: 'suspicious-test.example.com',
    website_url: 'https://suspicious-test.example.com',
    website_verified: false,
    is_suspended: false,
    role: 'user' as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  db.createProfile(testProfile, 0);
  const initialWallet = db.getWallet(testUserId);
  assert(initialWallet?.coin_balance === 0, 'Initial unverified wallet coin balance is 0');

  const verifyRes = db.verifyEmail(testUserId);
  assert(verifyRes.success === true, 'Email verification succeeds');
  assert(verifyRes.creditsAdded === 100, 'Atomic Welcome Bonus awards exactly 100 credits');

  const fundedWallet = db.getWallet(testUserId);
  assert(fundedWallet?.coin_balance === 100, 'Wallet reflects 100 coins after verification');

  // TEST 4: Daily Login Streak Logic
  console.log('\n--- 4. Testing Daily Login Streak ---');
  const streakRes = db.claimDailyStreak(testUserId);
  assert(streakRes.success === true, 'First daily streak claim succeeds');
  assert(streakRes.streakDay === 1, 'Streak day set to 1');
  assert(streakRes.reward === 10, 'Day 1 reward is +10 credits');

  const doubleStreak = db.claimDailyStreak(testUserId);
  assert(doubleStreak.success === false, 'Cannot claim streak twice in same 20h window');

  // TEST 5: Exchange Session Dwell-Time & Anti-Farm Lock
  console.log('\n--- 5. Testing Exchange Session & Anti-Farm Guards ---');
  const sessionInit = db.startExchangeSession(testUserId, oklCredit!.id);
  assert(sessionInit.success === true, 'Session successfully initialized');
  assert(!!sessionInit.session?.session_nonce, 'Cryptographic session nonce generated');

  // Heartbeat verification
  const hb1 = db.heartbeatSession(sessionInit.session!.id, testUserId, 5);
  assert(hb1.success === true, 'Heartbeat accepted');
  assert(hb1.accumulatedSec === 5, 'Accumulated dwell seconds incremented to 5s');
  assert(hb1.watchUnlocked === false, 'Watch remains locked before 30s dwell completed');

  // Complete dwell with multiple heartbeats (respecting anti-spoofing cap of max 7s per heartbeat)
  let hbLast;
  for (let i = 0; i < 6; i++) {
    hbLast = db.heartbeatSession(sessionInit.session!.id, testUserId, 5);
  }
  assert(hbLast?.accumulatedSec! >= 30, 'Accumulated dwell satisfies 30s threshold');
  assert(hbLast?.watchUnlocked === true, 'Watch stage unlocked after dwell satisfied');

  // Backdate started_at by 35s to satisfy the server-side anti-cheat wall-clock check
  const activeSession = db.getSessionById(sessionInit.session!.id);
  if (activeSession) {
    activeSession.started_at = new Date(Date.now() - 35000).toISOString();
  }

  // Complete session payout
  const compRes = db.completeExchangeSession(
    sessionInit.session!.id,
    testUserId,
    sessionInit.session!.session_nonce
  );
  assert(compRes.success === true, 'Exchange completion verified');
  assert(compRes.payout === 15, 'Payout of 15 credits verified');

  const finalWallet = db.getWallet(testUserId);
  assert(finalWallet?.coin_balance === 100 + 10 + 15, 'Wallet balance updated correctly to 125 coins');

  // TEST 6: Fraud Reporting & Auto-Flag Circuit Breaker
  console.log('\n--- 6. Testing Fraud Report & Auto-Flag Circuit Breaker ---');
  // Pre-verify test domain to satisfy asset ownership enforcement
  db.createAssetVerification(testUserId, 'website', 'suspicious-test.example.com');
  const userAsset = db.getVerifiedAssets(testUserId).find((a) => a.identifier === 'suspicious-test.example.com');
  if (userAsset) {
    userAsset.status = 'verified';
    userAsset.verified_at = new Date().toISOString();
  }

  // Create temporary test campaign to test circuit breaker
  const campRes = db.createCampaign(
    testUserId,
    'website',
    'credit_paid',
    'view',
    'Test Suspicious Site',
    'https://suspicious-test.example.com',
    30,
    10,
    10
  );
  assert(campRes.success === true, 'Test campaign created');
  const campId = campRes.campaign!.id;

  // Reporter 1
  const rep1 = db.reportFraud('user-rep-1', campId, 'malicious_redirect', 'Redirects to malware');
  assert(rep1.success === true, 'Report 1 recorded');
  assert(rep1.autoFlagged === false, 'Not flagged after 1 report');

  // Reporter 2
  const rep2 = db.reportFraud('user-rep-2', campId, 'malicious_redirect', 'Popup phishing');
  assert(rep2.autoFlagged === false, 'Not flagged after 2 reports');

  // Reporter 3 -> triggers circuit breaker
  const rep3 = db.reportFraud('user-rep-3', campId, 'frame_busting', 'Busts iframe and auto-closes');
  assert(rep3.autoFlagged === true, 'Circuit breaker triggered after 3 distinct reports');

  const flaggedCampaign = db.getCampaignById(campId);
  assert(flaggedCampaign?.status === 'flagged_under_review', 'Campaign status flipped to flagged_under_review');

  // TEST 7: Site Integrations (GSC & AdSense)
  console.log('\n--- 7. Testing Site Integrations (GSC & AdSense) ---');
  const integrations = db.getSiteIntegrations();
  assert(integrations.google_site_verification_tag === 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI', 'GSC tag migrated to official verification token');
  assert(cleanGscToken('<meta name="google-site-verification" content="d5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI" />') === 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI', 'cleanGscToken extracts token from full meta tag');
  assert(cleanGscToken('google-site-verification=d5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI') === 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI', 'cleanGscToken strips prefix');
  assert(cleanGscToken('d5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI') === 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI', 'cleanGscToken handles plain token');
  assert(integrations.adsense_enabled === true, 'AdSense enabled');
  assert(!!integrations.google_adsense_publisher_id, 'AdSense Publisher ID configured');

  // TEST 8: Asset Ownership, Domain Blocklist & Clean Meta Policy
  console.log('\n--- 8. Testing Asset Ownership, Domain Blocklist & Clean Policy Metadata ---');
  // 1. Domain Blocklist
  db.blockDomain('optout-victim-site.com', 'Testing owner block');
  assert(db.isDomainBlocked('optout-victim-site.com') === true, 'Domain opt-out recorded in blocklist');
  assert(db.isDomainBlocked('https://optout-victim-site.com/article') === true, 'Subpage URL blocked under opted-out domain');
  assert(db.isDomainBlocked('https://legitimate-exchange-site.com') === false, 'Non-blocked domain allowed');

  // 2. Asset Ownership Pre-Campaign Enforcement
  const seedCreatorId = '00000000-0000-0000-0000-000000000002';
  assert(db.isAssetVerified(seedCreatorId, 'website', 'oklaablog.blogspot.com') === true, 'Seed creator website asset is pre-verified');
  assert(db.isAssetVerified(seedCreatorId, 'website', 'randomunverifiedsite.com') === false, 'Unregistered/unverified asset blocked');

  // 3. Email Canonical Normalization
  const normEmail = normalizeEmail('u.s.e.r+alias123@gmail.com');
  assert(normEmail.canonicalEmail === 'user@gmail.com', 'Gmail dots and plus aliases cleanly normalized to canonical form');

  // 4. Policy Compliance Meta Hygiene
  assert(!APP_CONFIG.description.includes('AdSense impressions'), 'Meta description purges mentions of AdSense impressions');
  assert(!APP_CONFIG.description.includes('boost organic search metrics'), 'Meta description purges search metrics boost wording');
  assert(APP_CONFIG.title?.includes('Discovery Platform') || APP_CONFIG.tagline.includes('Discovery Platform'), 'Title/Tagline uses clean Discovery Platform framing');

  console.log('\n--- 9. Testing Single Administrator Exclusivity & Credentials ---');
  const allProfiles = db.getAllProfiles();
  const admins = allProfiles.filter((p) => p.role === 'admin');
  assert(admins.length === 1, `Exactly one administrator exists on the platform (found: ${admins.length})`);
  assert(admins[0].email.toLowerCase() === 'admin@trafiloop.org', 'Sole administrator email is admin@trafiloop.org');
  assert(admins[0].id === '00000000-0000-0000-0000-000000000001', 'Sole administrator has canonical ID');

  const adminByEmail = db.getProfileByEmail('admin@trafiloop.org');
  assert(adminByEmail?.role === 'admin', 'getProfileByEmail finds admin@trafiloop.org');

  const adminByUsername = db.getProfileByUsername('admin');
  assert(adminByUsername?.role === 'admin', 'getProfileByUsername(admin) resolves to sole administrator');

  const adminBySysadmin = db.getProfileByUsername('sysadmin');
  assert(adminBySysadmin?.role === 'admin', 'getProfileByUsername(sysadmin) resolves to sole administrator');

  console.log('\n--- 10. Testing Email Verification Gate & Optional Site Verification ---');
  // Create an unverified test user
  const unverifiedUserId = `unverified-user-${Date.now()}`;
  const unverifiedCode = '654321';
  const unverifiedToken = 'tok_test_optional_123';
  db.createProfile({
    id: unverifiedUserId,
    username: `unverified_${Date.now()}`,
    display_name: 'Unverified Test User',
    bio: '',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    email: `unverified-${Date.now()}@example.com`,
    canonical_email: `unverified-${Date.now()}@example.com`,
    email_verified: false, // Email NOT verified
    email_verification_code: unverifiedCode,
    email_verification_token: unverifiedToken,
    referral_code: `REF_${Date.now()}`,
    referred_by: null,
    welcome_bonus_claimed: false,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    website_url: 'https://my-unverified-site.com',
    website_domain: 'my-unverified-site.com',
    website_verified: false, // Website NOT verified
    website_verification_token: 'token123',
    website_verified_at: null,
    website_verification_method: null,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  // 1. Unverified email user tries to launch campaign -> MUST fail
  const blockedCamp = db.createCampaign(
    unverifiedUserId,
    'website',
    'reciprocal_1to1',
    'view',
    'Blocked Campaign',
    'https://my-unverified-site.com/blog',
    30,
    50,
    0
  );
  assert(blockedCamp.success === false, 'Campaign launch blocked when email is unverified');
  assert(blockedCamp.error?.includes('Email verification required'), 'Error mentions email verification required');

  // 2. User confirms their email
  const verifyResUnverified = db.verifyEmail(unverifiedUserId, unverifiedCode);
  assert(verifyResUnverified.success === true, 'Email successfully verified');

  // 3. First-time user launches campaign -> MUST enter 'pending_review' (one-time admin approval gate)
  const firstCamp = db.createCampaign(
    unverifiedUserId,
    'website',
    'reciprocal_1to1',
    'view',
    'My Unverified Website Campaign',
    'https://my-unverified-site.com/blog',
    30,
    50,
    0
  );
  assert(firstCamp.success === true, 'First campaign launched successfully for unverified website once email is confirmed');
  assert(firstCamp.campaign?.status === 'pending_review', 'First campaign is held in pending_review for one-time admin email inspection');

  // 4. Admin approves first campaign & sets one-time trust -> campaign goes active
  const soleAdmin = db.getProfileByEmail('admin@trafiloop.org')!;
  const approveRes = db.approveUserFirstCampaign(firstCamp.campaign!.id, soleAdmin.id);
  assert(approveRes.success === true, 'Admin approves first campaign');
  assert(db.getCampaignById(firstCamp.campaign!.id)?.status === 'active', 'Approved campaign becomes active in queue');
  assert(db.getProfileById(unverifiedUserId)?.campaign_trusted === true, 'Creator account marked campaign_trusted after one-time approval');

  // 5. Same creator launches a second campaign -> launches immediately as 'active' with NO review
  const secondCamp = db.createCampaign(
    unverifiedUserId,
    'website',
    'reciprocal_1to1',
    'view',
    'Second Instant Campaign',
    'https://my-unverified-site.com/page-2',
    30,
    25,
    0
  );
  assert(secondCamp.success === true && secondCamp.campaign?.status === 'active', 'Second campaign skips review and goes active immediately');

  // 6. Notification summary detects active unseen campaigns for another viewer
  const notifSummary = db.getUnseenCampaignSummary(testUserId, new Date(Date.now() - 60000).toISOString());
  assert(notifSummary.totalNewCount >= 2, 'Notification counter detects newly approved/launched campaigns');

  // 7. Spam-looking email user rejection refunds escrow and blocks future launches
  const spamUserId = `spam-user-${Date.now()}`;
  db.createProfile({
    id: spamUserId,
    username: `spam_${Date.now()}`,
    display_name: 'Spammy Email Tester',
    bio: '',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    email: `botfarm9999x.${Date.now()}@example.com`,
    canonical_email: `botfarm9999x.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: `SPAM_${Date.now()}`,
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 100);
  const spamCamp = db.createCampaign(spamUserId, 'website', 'credit_paid', 'view', 'Spam Camp', 'https://spam-site-test.com', 30, 5, 15);
  assert(spamCamp.campaign?.status === 'pending_review', 'Spammer first campaign enters pending_review');
  const rejectRes = db.rejectCampaignForSpamEmail(spamCamp.campaign!.id, soleAdmin.id);
  assert(rejectRes.success === true, 'Admin rejects campaign due to spam email');
  assert(db.getCampaignById(spamCamp.campaign!.id)?.status === 'rejected', 'Rejected campaign marked rejected');
  assert(db.getWallet(spamUserId)?.coin_balance === 100, 'Escrowed coins refunded back to creator wallet on rejection');
  const blockedRetry = db.createCampaign(spamUserId, 'website', 'reciprocal_1to1', 'view', 'Retry Camp', 'https://spam-site-test.com/2', 30, 10, 0);
  assert(blockedRetry.success === false && Boolean(blockedRetry.error?.includes('spam email')), 'Rejected spam-email user blocked from launching future campaigns');

  console.log('\n--- 11. Testing Telegram Bot, PTC Referral Cloaker & Off-Domain Guards ---');
  assert(sanitizeTargetUrl('https://t.me/tasksearnbot/task?startapp=30885345825203').valid === false, 'Telegram earn bot URL blocked');
  assert(sanitizeTargetUrl('https://linkgrand.com/?r=390846').valid === false, 'LinkGrand referral cloaker URL blocked');
  assert(sanitizeTargetUrl('https://oklaablog.blogspot.com/post-1').valid === true, 'Clean Blogspot URL allowed');
  assert(sanitizeTargetUrl('oklaablog.blogspot.com/post-1').valid === true, 'Bare domain path URL dynamically normalized & allowed');
  assert(sanitizeTargetUrl('https://trafiloop.org/').valid === false, 'TrafiLoop self-domain blocked for member submissions');
  assert(isUrlAllowedForRegisteredWebsite('https://linkgrand.com/?r=390846', 'myblog.com').allowed === false, 'Off-domain campaign URL blocked for registered website');
  assert(isUrlAllowedForRegisteredWebsite('myblog.com/article-2', 'myblog.com').allowed === true, 'Bare registered domain with subpath accepted dynamically');
  assert(isUrlAllowedForRegisteredWebsite('https://anything.com', '').allowed === false, 'Missing registered domain rejects arbitrary URL');
  const botCampRes = db.createCampaign(unverifiedUserId, 'website', 'reciprocal_1to1', 'view', 'TaskEarnBot', 'https://t.me/tasksearnbot/task?startapp=123', 180, 100, 0);
  assert(botCampRes.success === false, 'db.createCampaign rejects Telegram bot URL directly');

  console.log('\n--- 12. Testing 1:1 Return Visit Submission, 3-Watcher Pause & Inactivity Policy ---');
  // Create owner with a 1:1 campaign + 3 distinct watchers
  const recOwnerId = `rec-owner-${Date.now()}`;
  db.createProfile({
    id: recOwnerId,
    username: `recowner_${Date.now()}`,
    display_name: 'Owner Name',
    bio: '',
    avatar_url: '',
    email: `owner-${Date.now()}@gmail.com`,
    email_verified: true,
    referral_code: `REC_${Date.now()}`,
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    website_domain: 'ownerblog.com',
    website_url: 'https://ownerblog.com',
    campaign_trusted: true,
    campaign_approval_status: 'approved',
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 100);
  const recCamp = db.createCampaign(recOwnerId, 'website', 'reciprocal_1to1', 'view', 'Owner 1:1 Loop', 'https://ownerblog.com/post', 30, 50, 0);
  assert(recCamp.success === true && recCamp.campaign?.status === 'active', 'Trusted owner 1:1 campaign created active');

  let firstReturnVisitId = '';
  for (let i = 1; i <= 3; i++) {
    const wId = `watcher-${i}-${Date.now()}`;
    db.createProfile({
      id: wId,
      username: `watcher_${i}_${Date.now()}`,
      display_name: `Watcher ${i}`,
      bio: '',
      avatar_url: '',
      email: `watcher${i}-${Date.now()}@gmail.com`,
      email_verified: true,
      referral_code: `W${i}_${Date.now()}`,
      referred_by: null,
      welcome_bonus_claimed: true,
      trust_score: 100,
      streak_count: 0,
      last_streak_at: null,
      is_suspended: false,
      website_domain: `watcher${i}.com`,
      website_url: `https://watcher${i}.com`,
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, 100);

    const sInit = db.startExchangeSession(wId, recCamp.campaign!.id);
    for (let h = 0; h < 6; h++) {
      db.heartbeatSession(sInit.session!.id, wId, 5);
    }
    const sessObj = db.getSessionById(sInit.session!.id)!;
    sessObj.started_at = new Date(Date.now() - 35000).toISOString();
    const sComp = db.completeExchangeSession(sInit.session!.id, wId, sInit.session!.session_nonce);
    assert(sComp.success === true, `Watcher ${i} completes 1:1 visit`);
    assert(db.getCompletedCampaignIds(wId).has(recCamp.campaign!.id), `Campaign marked completed for watcher ${i}`);

    if (i === 1) {
      const badSubmit = db.submitReciprocalReturnUrl(wId, recCamp.campaign!.id, sInit.session!.id, 'https://other-spam-site.com/ads');
      assert(badSubmit.success === false, 'Off-domain spam URL blocked on 1:1 return submission');
      const selfHostSubmit = db.submitReciprocalReturnUrl(wId, recCamp.campaign!.id, sInit.session!.id, 'trafiloop.org');
      assert(selfHostSubmit.success === false, 'TrafiLoop.org self-submission blocked on 1:1 return URL');
    }

    const submittedInput = i === 2 ? `watcher${i}.com/my-post` : `https://watcher${i}.com/my-post`;
    const goodSubmit = db.submitReciprocalReturnUrl(wId, recCamp.campaign!.id, sInit.session!.id, submittedInput);
    assert(goodSubmit.success === true, `Watcher ${i} registered site URL accepted`);
    if (i === 1) firstReturnVisitId = goodSubmit.returnVisit!.id;
  }

  assert(db.getCampaignById(recCamp.campaign!.id)?.status === 'paused', '1:1 campaign auto-paused after 3 unreturned watchers');

  // Owner watches one submitted site -> pending drops to 2 (<3) -> campaign auto-resumes
  const retSess = db.startReciprocalReturnSession(recOwnerId, firstReturnVisitId);
  assert(retSess.success === true, 'Owner can start dwell session on submitted 1:1 return site');
  for (let h = 0; h < 6; h++) {
    db.heartbeatSession(retSess.session!.id, recOwnerId, 5);
  }
  db.getSessionById(retSess.session!.id)!.started_at = new Date(Date.now() - 35000).toISOString();
  const retComp = db.completeExchangeSession(retSess.session!.id, recOwnerId, retSess.session!.session_nonce);
  assert(retComp.success === true && retComp.campaignsResumed === true, 'Owner completing return visit auto-resumes paused 1:1 campaign');
  assert(db.getCampaignById(recCamp.campaign!.id)?.status === 'active', '1:1 campaign is back active');

  // Inactivity 5-day detection + policy block (login still works)
  const sleepyId = `sleepy-${Date.now()}`;
  const sixDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString();
  db.createProfile({
    id: sleepyId,
    username: `sleepy_${Date.now()}`,
    display_name: 'Sleepy Creator',
    bio: '',
    avatar_url: '',
    email: `sleepy-${Date.now()}@gmail.com`,
    email_verified: true,
    referral_code: `SLP_${Date.now()}`,
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    last_login_at: sixDaysAgo,
    role: 'user',
    created_at: sixDaysAgo,
    updated_at: sixDaysAgo,
  }, 100);
  const cands1 = db.getInactivityAutomationCandidates();
  assert(cands1.marketingCandidates.some((u) => u.id === sleepyId), '5+ day inactive user detected for marketing email');
  db.markInactivityMarketingSent(sleepyId, 'credits_waiting', 'Test subject', true, Date.now() - 1000);
  const cands2 = db.getInactivityAutomationCandidates();
  assert(cands2.policyBlockCandidates.some((u) => u.id === sleepyId), 'User past random deadline detected for profile policy block');
  db.applyInactivityPolicyBlock(sleepyId, 'Policy Notice', true);
  const blockedProfile = db.getProfileById(sleepyId)!;
  assert(blockedProfile.profile_policy_blocked === true && blockedProfile.is_banned !== true && blockedProfile.is_suspended !== true, 'Profile policy blocked while keeping login enabled');

  console.log('\n====================================================');
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal error during test run:', err);
  process.exit(1);
});
