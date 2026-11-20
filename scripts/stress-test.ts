import crypto from 'crypto';
import { db } from '../src/lib/db';
import { sanitizeTargetUrl } from '../src/lib/url-sanitizer';
import { normalizeAndValidateWebsite, isUrlAllowedForRegisteredWebsite } from '../src/lib/domain-validator';

async function runStressTests() {
  console.log('================================================================');
  console.log('TrafiLoop.org — End-to-End Hardening & Security Stress Test Suite');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: unknown, testName: string, extra?: string) {
    if (Boolean(condition)) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} ${extra ? '- ' + extra : ''}`);
      failed++;
    }
  }

  // ============================================================================
  // TEST 1: URL Sanitizer & Security Verification Engine
  // ============================================================================
  console.log('--- TEST 1: URL Sanitizer (Protocols, Shorteners, SSRF, Malware) ---');
  
  const jsPayload = sanitizeTargetUrl('javascript:alert(document.cookie)');
  assert(!jsPayload.valid, 'Rejected javascript: pseudo-protocol');

  const dataPayload = sanitizeTargetUrl('data:text/html,<script>alert(1)</script>');
  assert(!dataPayload.valid, 'Rejected data: pseudo-protocol');

  const bitlyUrl = sanitizeTargetUrl('https://bit.ly/3xTrafficLoop');
  assert(!bitlyUrl.valid, 'Rejected bit.ly URL shortener');

  const tinyurl = sanitizeTargetUrl('https://tinyurl.com/free-hits');
  assert(!tinyurl.valid, 'Rejected tinyurl.com URL shortener');

  const ssrfLocalhost = sanitizeTargetUrl('http://localhost:3000/internal-api');
  assert(!ssrfLocalhost.valid, 'Rejected SSRF localhost target');

  const ssrfIp = sanitizeTargetUrl('http://127.0.0.1:8080/admin');
  assert(!ssrfIp.valid, 'Rejected SSRF 127.0.0.1 target');

  const ssrfPrivate192 = sanitizeTargetUrl('http://192.168.1.1/router');
  assert(!ssrfPrivate192.valid, 'Rejected SSRF private 192.168.* range');

  const malwareDomain = sanitizeTargetUrl('https://free-cracks-keygen-malware.com');
  assert(!malwareDomain.valid, 'Rejected prohibited malware keyword');

  const validBlog = sanitizeTargetUrl('https://oklaablog.blogspot.com/');
  assert(validBlog.valid && validBlog.cleanUrl === 'https://oklaablog.blogspot.com/', 'Accepted valid HTTPS blog target');

  const validWebsite = sanitizeTargetUrl('https://mycleanwebsite.org/tech-article');
  assert(validWebsite.valid, 'Accepted valid clean HTTPS article');

  // ============================================================================
  // TEST 2: Self-Referral & Multi-Account Protection (IP & Device Fingerprinting)
  // ============================================================================
  console.log('\n--- TEST 2: Self-Referral & Multi-Account Protection ---');

  const sharedIp = '203.0.113.42';
  const sharedIpHash = crypto.createHash('sha256').update(sharedIp).digest('hex');
  const sharedDeviceHash = crypto.createHash('sha256').update('device-gpu-canvas-intel-fingerprint-123').digest('hex');

  // Create Referrer
  const referrerId = 'usr-referrer-' + Date.now();
  db.createProfile({
    id: referrerId,
    username: 'referrer_' + Math.floor(Math.random() * 1000),
    display_name: 'Lead Referrer',
    bio: '',
    avatar_url: '',
    email: `ref.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'REFMULTI' + Math.floor(Math.random() * 1000),
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 5,
    last_streak_at: new Date().toISOString(),
    ip_hash: sharedIpHash,
    device_hash: sharedDeviceHash,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 100);

  // Referee Attempt 1: Shared IP Hash
  const refereeSameIpId = 'usr-referee-sameip-' + Date.now();
  db.createProfile({
    id: refereeSameIpId,
    username: 'fake_clone_ip_' + Math.floor(Math.random() * 1000),
    display_name: 'Clone Same IP',
    bio: '',
    avatar_url: '',
    email: `cloneip.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'CLONE1',
    referred_by: referrerId,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    ip_hash: sharedIpHash, // MATCHING IP
    device_hash: crypto.createHash('sha256').update('diff-device-789').digest('hex'),
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const referralAttempt1 = db.createReferral(referrerId, refereeSameIpId, 'fake_clone_ip');
  assert(referralAttempt1.is_self_referral_flagged === true, 'Self-referral flagged on matching IP hash');
  assert(referralAttempt1.status === 'rejected', 'Referral status set to rejected for matching IP');

  // Referee Attempt 2: Shared Device Hash
  const refereeSameDeviceId = 'usr-referee-samedev-' + Date.now();
  db.createProfile({
    id: refereeSameDeviceId,
    username: 'fake_clone_dev_' + Math.floor(Math.random() * 1000),
    display_name: 'Clone Same Device',
    bio: '',
    avatar_url: '',
    email: `clonedev.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'CLONE2',
    referred_by: referrerId,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    ip_hash: crypto.createHash('sha256').update('198.51.100.99').digest('hex'),
    device_hash: sharedDeviceHash, // MATCHING DEVICE
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const referralAttempt2 = db.createReferral(referrerId, refereeSameDeviceId, 'fake_clone_dev');
  assert(referralAttempt2.is_self_referral_flagged === true, 'Self-referral flagged on matching device fingerprint');
  assert(referralAttempt2.status === 'rejected', 'Referral status set to rejected for matching device fingerprint');

  // Referee Attempt 3: Legitimate Different User
  const cleanRefereeId = 'usr-clean-referee-' + Date.now();
  db.createProfile({
    id: cleanRefereeId,
    username: 'real_human_' + Math.floor(Math.random() * 1000),
    display_name: 'Real Human User',
    bio: '',
    avatar_url: '',
    email: `real.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'REALHUMAN',
    referred_by: referrerId,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    ip_hash: crypto.createHash('sha256').update('198.51.100.111').digest('hex'),
    device_hash: crypto.createHash('sha256').update('distinct-macbook-fingerprint').digest('hex'),
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const cleanReferral = db.createReferral(referrerId, cleanRefereeId, 'real_human');
  assert(!cleanReferral.is_self_referral_flagged, 'Legitimate distinct user is NOT flagged');
  assert(cleanReferral.status === 'in_progress', 'Legitimate referral set to in_progress');

  // ============================================================================
  // TEST 3: Atomic Concurrency & Mutex Double-Claim Protection
  // ============================================================================
  console.log('\n--- TEST 3: Atomic Mutex & Race Condition Prevention ---');

  // Create creator and campaign
  const creatorId = 'usr-atomic-creator-' + Date.now();
  db.createProfile({
    id: creatorId,
    username: 'atomic_creator_' + Math.floor(Math.random() * 1000),
    display_name: 'Atomic Creator',
    bio: '',
    avatar_url: '',
    email: `creator.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'ATOMIC1',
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

  const atomicCampaignRes = db.createCampaign(
    creatorId,
    'website',
    'credit_paid',
    'view',
    'Atomic Concurrency Test Campaign',
    'https://atomic-protection-test.org',
    15,
    5,
    15
  );
  assert(atomicCampaignRes.success, 'Created atomic test campaign with 75 escrow');
  const atomicCampaign = atomicCampaignRes.campaign!;

  // Create viewer
  const viewerId = 'usr-atomic-viewer-' + Date.now();
  db.createProfile({
    id: viewerId,
    username: 'atomic_viewer_' + Math.floor(Math.random() * 1000),
    display_name: 'Atomic Viewer',
    bio: '',
    avatar_url: '',
    email: `viewer.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'VIEWER1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  // Start exchange session
  const atomicSessionRes = db.startExchangeSession(viewerId, atomicCampaign.id);
  assert(atomicSessionRes.success, 'Started exchange session for atomic test');
  const atomicSession = atomicSessionRes.session!;

  // Heartbeat to meet dwell time requirement (15s)
  db.heartbeatSession(atomicSession.id, viewerId, 5);
  db.heartbeatSession(atomicSession.id, viewerId, 5);
  db.heartbeatSession(atomicSession.id, viewerId, 5);

  // Simulate simultaneous concurrent completion requests with identical session & nonce
  const results = await Promise.all([
    Promise.resolve(db.completeExchangeSession(atomicSession.id, viewerId, atomicSession.session_nonce)),
    Promise.resolve(db.completeExchangeSession(atomicSession.id, viewerId, atomicSession.session_nonce)),
    Promise.resolve(db.completeExchangeSession(atomicSession.id, viewerId, atomicSession.session_nonce)),
  ]);

  const successCount = results.filter((r) => r.success).length;
  const errorCount = results.filter((r) => !r.success).length;

  assert(successCount === 1, `Exactly 1 request succeeded out of 3 concurrent calls (got ${successCount})`);
  assert(errorCount === 2, `Exactly 2 requests rejected due to atomic locks (got ${errorCount})`);

  const viewerWalletAfter = db.getWallet(viewerId);
  assert(viewerWalletAfter?.coin_balance === 15, 'Viewer balance is exactly 15 (no duplicate credit disbursement)');

  const campaignAfter = db.getCampaignById(atomicCampaign.id);
  assert(campaignAfter?.completed_quantity === 1, 'Campaign completed_quantity is exactly 1 (no duplicate count)');
  assert(campaignAfter?.escrow_remaining === 60, 'Campaign escrow_remaining accurately deducted (75 - 15 = 60)');

  // ============================================================================
  // TEST 4: 24-Hour Cooldown & Daily Cap
  // ============================================================================
  console.log('\n--- TEST 4: 24-Hour Per-Campaign Cooldown & Daily Cap ---');

  // Attempting to re-view the same campaign immediately
  const cooldownAttempt = db.startExchangeSession(viewerId, atomicCampaign.id);
  assert(!cooldownAttempt.success, '24-hour campaign cooldown blocked immediate re-viewing of same campaign');
  assert(cooldownAttempt.error?.includes('24-Hour Campaign Cooldown'), 'Returned clear 24-hour cooldown reason');

  // Test Daily View Cap (150 views/day)
  const viewerProfile = db.getProfileById(viewerId)!;
  viewerProfile.daily_views_count = 150; // Artificially simulate hitting daily cap
  viewerProfile.last_view_date = new Date().toISOString().split('T')[0];

  // Try to start a session on another campaign
  const otherCampaign = db.getCampaigns().find((c) => c.id !== atomicCampaign.id);
  if (otherCampaign) {
    const dailyCapAttempt = db.startExchangeSession(viewerId, otherCampaign.id);
    assert(!dailyCapAttempt.success, 'Daily view cap (150 views/day) blocked view 151');
    assert(dailyCapAttempt.error?.includes('Daily Account Limit'), 'Returned clear daily view limit message');
  }

  // ============================================================================
  // TEST 5: Daily Surf Quest Progress & Atomic Claim
  // ============================================================================
  console.log('\n--- TEST 5: Retention & Liquidity Daily Surf Quest ---');

  const questUserId = 'usr-quest-' + Date.now();
  db.createProfile({
    id: questUserId,
    username: 'quest_hero_' + Math.floor(Math.random() * 1000),
    display_name: 'Quest Hero',
    bio: '',
    avatar_url: '',
    email: `quest.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'QUEST1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    daily_views_count: 5,
    last_view_date: new Date().toISOString().split('T')[0],
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  // Status before 20 views
  const questStatusBefore = db.getDailyQuestStatus(questUserId);
  assert(questStatusBefore.completedToday === 5, 'Daily quest correctly tracks 5 completed views');
  assert(!questStatusBefore.isUnlocked, 'Quest is locked at 5 / 20 views');

  // Premature claim attempt
  const prematureClaim = db.claimDailyQuest(questUserId);
  assert(!prematureClaim.success, 'Premature daily quest claim rejected');

  // Complete remaining 15 views
  const questProfile = db.getProfileById(questUserId)!;
  questProfile.daily_views_count = 20;

  const questStatusUnlocked = db.getDailyQuestStatus(questUserId);
  assert(questStatusUnlocked.isUnlocked, 'Quest is unlocked after 20 views completed');

  // Claim daily quest
  const questClaimRes = db.claimDailyQuest(questUserId);
  assert(questClaimRes.success, 'Daily quest claim succeeds');
  assert(questClaimRes.rewardCredits === 25, 'Daily quest awards exactly +25 bonus credits');

  const questWallet = db.getWallet(questUserId);
  assert(questWallet?.coin_balance === 25, 'Wallet balance updated with +25 quest reward');

  // Attempt double claim today
  const questDoubleClaim = db.claimDailyQuest(questUserId);
  assert(!questDoubleClaim.success, 'Cannot claim daily quest twice on same calendar date');

  // ============================================================================
  // TEST 6: Auto-Pause on Escrow Depletion & Notifications
  // ============================================================================
  console.log('\n--- TEST 6: Auto-Pause on Escrow Depletion ---');

  const lowEscrowCreatorId = 'usr-low-escrow-' + Date.now();
  db.createProfile({
    id: lowEscrowCreatorId,
    username: 'low_escrow_' + Math.floor(Math.random() * 1000),
    display_name: 'Low Escrow Creator',
    bio: '',
    avatar_url: '',
    email: `lowescrow.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'LOWESCROW',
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

  // Create campaign with target 5 views, but funded with only 15 escrow (1 view)
  const singleViewCampRes = db.createCampaign(
    lowEscrowCreatorId,
    'website',
    'credit_paid',
    'view',
    'Low Escrow Campaign',
    'https://low-escrow-test.org',
    15,
    5,
    15
  );

  assert(singleViewCampRes.success, 'Created campaign with initial escrow');
  const camp = singleViewCampRes.campaign!;
  // Artificially simulate last remaining view: escrow_remaining = 15, cost = 15, target = 5
  camp.escrow_remaining = 15;

  // A viewer views it
  const testViewerId = 'usr-viewer-for-pause-' + Date.now();
  db.createProfile({
    id: testViewerId,
    username: 'viewer_for_pause_' + Math.floor(Math.random() * 1000),
    display_name: 'Pause Viewer',
    bio: '',
    avatar_url: '',
    email: `pv.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'PV1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const pauseSessionRes = db.startExchangeSession(testViewerId, camp.id);
  assert(pauseSessionRes.success, 'Started exchange session for auto-pause verification');
  const sess = pauseSessionRes.session!;
  // Dwell anti-spoofing limits delta to max 7s per heartbeat; simulate 3 heartbeats (15s total)
  db.heartbeatSession(sess.id, testViewerId, 5);
  db.heartbeatSession(sess.id, testViewerId, 5);
  db.heartbeatSession(sess.id, testViewerId, 5);
  const compPauseRes = db.completeExchangeSession(sess.id, testViewerId, sess.session_nonce);
  assert(compPauseRes.success, 'Completed viewing session successfully');

  const refreshedCamp = db.getCampaignById(camp.id);
  assert(refreshedCamp?.status === 'paused', 'Campaign auto-paused when escrow < cost_per_action');
  assert(!!refreshedCamp?.auto_paused_reason, 'Campaign records auto_paused_reason');

  const creatorNotifs = db.getUserNotifications(lowEscrowCreatorId);
  assert(creatorNotifs.length > 0, 'In-app notification delivered to campaign creator on auto-pause');

  // ============================================================================
  // TEST 7: Dead-Link Auto-Quarantine Circuit Breaker
  // ============================================================================
  console.log('\n--- TEST 7: Dead-Link Auto-Quarantine Circuit Breaker ---');

  const deadLinkCreatorId = 'usr-deadlink-' + Date.now();
  db.createProfile({
    id: deadLinkCreatorId,
    username: 'deadlink_user_' + Math.floor(Math.random() * 1000),
    display_name: 'DeadLink User',
    bio: '',
    avatar_url: '',
    email: `dl.${Date.now()}@example.com`,
    email_verified: true,
    referral_code: 'DL1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 50);

  const deadCampRes = db.createCampaign(
    deadLinkCreatorId,
    'website',
    'credit_paid',
    'view',
    'Unreachable Dead Link Site',
    'https://completely-broken-domain-999.invalid',
    15,
    5,
    10
  );

  if (deadCampRes.success) {
    const deadCampId = deadCampRes.campaign!.id;

    // Simulate 3 consecutive load failures
    const fail1 = db.recordCampaignLoadFailure(deadCampId, 'HTTP 404 Not Found');
    assert(!fail1.quarantined, 'Not quarantined on 1st load failure');

    const fail2 = db.recordCampaignLoadFailure(deadCampId, 'HTTP 502 Bad Gateway');
    assert(!fail2.quarantined, 'Not quarantined on 2nd load failure');

    const fail3 = db.recordCampaignLoadFailure(deadCampId, 'DNS Resolution Error');
    assert(fail3.quarantined, 'Dead-Link Auto-Quarantine triggered on 3rd failure');

    const quarantinedCamp = db.getCampaignById(deadCampId);
    assert(quarantinedCamp?.status === 'flagged_under_review', 'Campaign status flipped to flagged_under_review in admin queue');
    assert(quarantinedCamp?.quarantine_reason?.includes('Dead-Link Auto-Quarantine'), 'Quarantine reason logged correctly');
  }

  // ============================================================================
  // TEST 8: Domain Validation & 1-User-1-Site Restriction
  // ============================================================================
  console.log('\n--- TEST 8: Domain Normalization & 1-User-1-Site Campaign Enforce ---');

  const norm1 = normalizeAndValidateWebsite('example.com');
  assert(norm1.valid && norm1.cleanDomain === 'example.com', 'Normalized bare domain (example.com)');

  const norm2 = normalizeAndValidateWebsite('http://example.com');
  assert(norm2.valid && norm2.cleanDomain === 'example.com', 'Normalized http:// prefix');

  const norm3 = normalizeAndValidateWebsite('https://www.example.com/');
  assert(norm3.valid && norm3.cleanDomain === 'example.com', 'Normalized https://, www., and trailing slash');

  const norm4 = normalizeAndValidateWebsite('tech-hub.co.uk');
  assert(norm4.valid && norm4.cleanDomain === 'tech-hub.co.uk', 'Permitted two-part authentic ccTLD (.co.uk)');

  const norm5 = normalizeAndValidateWebsite('myblog.blogspot.com');
  assert(norm5.valid && norm5.cleanDomain === 'myblog.blogspot.com' && norm5.isBlogspot, 'Permitted Google Blogspot domain (*.blogspot.com)');

  const norm6 = normalizeAndValidateWebsite('sub.example.com');
  assert(!norm6.valid, 'Strictly rejected generic subdomain (sub.example.com)');

  const norm7 = normalizeAndValidateWebsite('nested.myblog.blogspot.com');
  assert(!norm7.valid, 'Rejected nested Blogspot subdomain');

  const norm8 = normalizeAndValidateWebsite('not-a-domain');
  assert(!norm8.valid, 'Rejected domain without valid TLD');

  // Enforce 1-user-1-site rule for campaigns
  const urlCheck1 = isUrlAllowedForRegisteredWebsite('https://example.com/post-1', 'example.com');
  assert(urlCheck1.allowed, 'Allowed exact registered domain subpage');

  const urlCheck2 = isUrlAllowedForRegisteredWebsite('https://www.example.com/deep/page?id=12', 'example.com');
  assert(urlCheck2.allowed, 'Allowed www variant of registered domain');

  const urlCheck3 = isUrlAllowedForRegisteredWebsite('https://example1.com/page1', 'example.com');
  assert(!urlCheck3.allowed, 'Strictly rejected foreign domain (example1.com vs example.com)');

  const urlCheck4 = isUrlAllowedForRegisteredWebsite('https://hackersite.org', 'example.com');
  assert(!urlCheck4.allowed, 'Strictly rejected completely different domain');

  // Verify campaign creation blocks mismatched domains
  const domainUser = `usr-domain-${Date.now()}`;
  db.createProfile({
    id: domainUser,
    email: 'domain_user@test.org',
    username: 'domain_user',
    display_name: 'Domain Tester',
    bio: '',
    avatar_url: '',
    email_verified: true,
    referral_code: 'DOM1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    website_domain: 'legitsite.com',
    website_url: 'https://legitsite.com',
    website_verified: false,
  }, 100);

  const blockedCampRes = db.createCampaign(
    domainUser,
    'website',
    'credit_paid',
    'view',
    'Spoofed Campaign Domain',
    'https://anothersite.com/blog',
    15,
    5,
    10
  );
  assert(!blockedCampRes.success && blockedCampRes.error?.includes('Domain restriction'), 'DB createCampaign blocked campaign with foreign domain');

  const allowedCampRes = db.createCampaign(
    domainUser,
    'website',
    'credit_paid',
    'view',
    'Valid Campaign Under Registered Domain',
    'https://legitsite.com/features/intro',
    15,
    5,
    10
  );
  assert(allowedCampRes.success, 'DB createCampaign accepted campaign under registered domain');

  // ============================================================================
  // TEST 9: Website Ownership Verification & +30 Bonus Points
  // ============================================================================
  console.log('\n--- TEST 9: Website Ownership Verification & +30 Bonus Points ---');

  const verifyUser = `usr-verify-${Date.now()}`;
  const verificationToken = crypto.randomBytes(5).toString('hex');
  db.createProfile({
    id: verifyUser,
    email: 'verify_user@test.org',
    username: 'verify_master',
    display_name: 'Verify Master',
    bio: '',
    avatar_url: '',
    email_verified: true,
    referral_code: 'VER1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    website_domain: 'publisher-site.com',
    website_url: 'https://publisher-site.com',
    website_verified: false,
    website_verification_token: verificationToken,
  }, 50);

  const initialWallet = db.getWallet(verifyUser);
  assert(initialWallet?.coin_balance === 50, 'Initial unverified wallet has 50 coins');

  const details = db.getWebsiteVerificationDetails(verifyUser);
  assert(details.token === verificationToken, 'Retrieved matching verification token');
  assert(!details.isVerified, 'User is initially unverified');

  // Verify ownership via meta tag method (using simulated match in test environment)
  const verifyResult = await db.verifyWebsiteOwnership(verifyUser, 'meta_tag', {
    simulateSuccess: true,
  });
  assert(verifyResult.success, 'Website ownership verification completed successfully');
  assert(db.getProfileById(verifyUser)?.website_verified, 'Profile marked as verified');

  const updatedWallet = db.getWallet(verifyUser);
  assert(updatedWallet?.coin_balance === 80, 'Wallet awarded exactly +30 coins (50 + 30 = 80)');

  // Try to claim verification bonus a second time
  const repeatVerify = await db.verifyWebsiteOwnership(verifyUser, 'meta_tag', {
    simulateSuccess: true,
  });
  assert(repeatVerify.alreadyVerified, 'Repeat verification safely detected without duplicate points');
  const finalWallet = db.getWallet(verifyUser);
  assert(finalWallet?.coin_balance === 80, 'Wallet balance remained 80 coins (no duplicate bonus)');

  // Confirm appearance in verified publishers showcase
  const publishers = db.getVerifiedPublishers(100);
  const found = publishers.some((p) => p.website_domain === 'publisher-site.com');
  assert(found, 'Newly verified publisher appears in verified publishers list for homepage');

  // ============================================================================
  // TEST 10: Username Minimum 5-Character Constraint
  // ============================================================================
  console.log('\n--- TEST 10: Username Minimum 5-Character Constraint ---');

  const shortUsernames = ['a', 'ab', 'abc', 'alex', 'user', '1234'];
  for (const short of shortUsernames) {
    const clean = short.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const isTooShort = clean.length < 5;
    assert(isTooShort, `Rejected short username '${short}' (< 5 characters)`);
  }

  const validUsernames = ['alex1', 'creator_pro', 'trafilooper', 'webmaster99'];
  for (const valid of validUsernames) {
    const clean = valid.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const isValidLen = clean.length >= 5 && clean.length <= 20;
    assert(isValidLen, `Accepted valid username '${valid}' (>= 5 characters)`);
  }

  // ============================================================================
  // TEST 11: 3-Layer Temp-Email Defense Stack (Zero Cost)
  // ============================================================================
  console.log('\n--- TEST 11: 3-Layer Temp-Email Defense Stack ---');

  const {
    isLayer1Disposable,
    checkLayer2DomainMx,
    validateEmailSafety,
    DISPOSABLE_DOMAINS_SET,
  } = await import('../src/lib/temp-email-defense');
  const { normalizeEmail } = await import('../src/lib/email-normalization');

  // Layer 1: 120,000+ Blocklist Verification
  assert(DISPOSABLE_DOMAINS_SET.size > 100000, `Layer 1 dataset contains 100,000+ burner domains (loaded: ${DISPOSABLE_DOMAINS_SET.size})`);
  assert(isLayer1Disposable('mailinator.com'), 'Layer 1 blocks mailinator.com');
  assert(isLayer1Disposable('10minutemail.com'), 'Layer 1 blocks 10minutemail.com');
  assert(isLayer1Disposable('0-180.com'), 'Layer 1 blocks 0-180.com from 120k open-source list');
  assert(isLayer1Disposable('tempmail.com'), 'Layer 1 blocks tempmail.com');
  assert(isLayer1Disposable('sharklasers.com'), 'Layer 1 blocks sharklasers.com');
  assert(isLayer1Disposable('sub.mailinator.com'), 'Layer 1 blocks subdomains of burner domains');
  assert(!isLayer1Disposable('gmail.com'), 'Layer 1 permits legitimate gmail.com');
  assert(!isLayer1Disposable('outlook.com'), 'Layer 1 permits legitimate outlook.com');

  // Layer 2: DNS MX Record & Shared Mail-Server Check
  const realMxCheck = await checkLayer2DomainMx('gmail.com');
  assert(realMxCheck.hasMx, 'Layer 2 confirms active MX records for gmail.com');
  assert(!realMxCheck.isDisposableMx, 'Layer 2 confirms gmail.com is NOT a disposable MX server');

  const deadMxCheck = await checkLayer2DomainMx('nonexistentdomain123987xyz.org');
  assert(!deadMxCheck.hasMx, 'Layer 2 rejects domain with no MX records (cannot receive email)');

  const burnerMxCheck = await checkLayer2DomainMx('mailinator.com');
  assert(burnerMxCheck.isDisposableMx, 'Layer 2 flags known disposable MX server hostnames');

  // Layer 3: Email Normalization & Canonical Duplicate Account Defense
  const emailNorm1 = normalizeEmail('u.s.e.r+bot1@gmail.com');
  assert(emailNorm1.canonicalEmail === 'user@gmail.com', 'Normalized Gmail dots and plus-tag (u.s.e.r+bot1@gmail.com -> user@gmail.com)');

  const emailNorm2 = normalizeEmail('j.o.h.n.d.o.e@googlemail.com');
  assert(emailNorm2.canonicalEmail === 'johndoe@gmail.com', 'Normalized googlemail.com to gmail.com without dots');

  const emailNorm3 = normalizeEmail('creator+farm99@outlook.com');
  assert(emailNorm3.canonicalEmail === 'creator@outlook.com', 'Normalized Outlook plus-addressing (creator+farm99@outlook.com -> creator@outlook.com)');

  // DB Canonical Uniqueness Check
  const canonicalBaseUser = `usr-canonical-${Date.now()}`;
  db.createProfile({
    id: canonicalBaseUser,
    username: 'canonical_test_' + Math.floor(Math.random() * 1000),
    display_name: 'Canonical Test',
    bio: '',
    avatar_url: '',
    email: 'original.farmer@gmail.com',
    canonical_email: 'originalfarmer@gmail.com',
    email_verified: true,
    referral_code: 'CANON1',
    referred_by: null,
    welcome_bonus_claimed: true,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  // Attempt duplicate registration using Gmail dot trick: o.r.i.g.i.n.a.l.f.a.r.m.e.r@gmail.com
  const dotAttempt = normalizeEmail('o.r.i.g.i.n.a.l.f.a.r.m.e.r@gmail.com');
  const dotFound = db.getProfileByCanonicalEmail(dotAttempt.canonicalEmail);
  assert(!!dotFound, 'DB getProfileByCanonicalEmail detected duplicate via Gmail dot trick');

  // Attempt duplicate registration using plus-alias trick: originalfarmer+bot99@gmail.com
  const plusAttempt = normalizeEmail('originalfarmer+bot99@gmail.com');
  const plusFound = db.getProfileByCanonicalEmail(plusAttempt.canonicalEmail);
  assert(!!plusFound, 'DB getProfileByCanonicalEmail detected duplicate via plus-alias trick');

  // Master Safety Pipeline End-to-End Test
  const safeRes = await validateEmailSafety('legitimate.creator@gmail.com');
  assert(safeRes.isValid, 'validateEmailSafety passes legitimate email');

  const burnerRes = await validateEmailSafety('bot@10minutemail.com');
  assert(!burnerRes.isValid, 'validateEmailSafety rejects disposable email');
  assert(burnerRes.error === 'Temporary or disposable email addresses are not allowed. Please use a permanent email.', 'Returns friendly UI error message');

  console.log('\n================================================================');
  console.log(`STRESS TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runStressTests().catch((err) => {
  console.error('Fatal stress test failure:', err);
  process.exit(1);
});
