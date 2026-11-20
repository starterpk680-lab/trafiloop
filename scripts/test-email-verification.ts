import { db } from '../src/lib/db';
import { sendVerificationEmail } from '../src/lib/email-service';

console.log('================================================================');
console.log('Testing Email Verification: 6-Digit Codes, Tokens & SMTP Dispatch');
console.log('================================================================\n');

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string) {
  if (condition) {
    console.log(`[PASS] ${msg}`);
    passed++;
  } else {
    console.error(`[FAIL] ${msg}`);
    failed++;
  }
}

// 1. Create a test unverified user
const testEmail = `verify_tester_${Date.now()}@gmail.com`;
const testUserId = `user-verify-${Date.now()}`;
const newProfile = db.createProfile({
  id: testUserId,
  username: `vuser_${Date.now()}`.slice(0, 15),
  display_name: 'Verification Tester',
  bio: 'Testing verification flows',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
  email: testEmail,
  email_verified: false,
  referral_code: 'REF' + Date.now().toString().slice(-6),
  referred_by: null,
  welcome_bonus_claimed: false,
  trust_score: 100,
  streak_count: 0,
  last_streak_at: null,
  website_url: 'https://mytestblog.blogspot.com',
  website_domain: 'mytestblog.blogspot.com',
  website_verified: false,
  is_suspended: false,
  role: 'user',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}, 0);

assert(Boolean(newProfile), 'Profile created successfully');
assert(newProfile.email_verified === false, 'User starts unverified');
assert(typeof newProfile.email_verification_code === 'string', '6-digit code generated automatically');
assert(newProfile.email_verification_code!.length === 6, 'Verification code has exact 6 digits');
assert(typeof newProfile.email_verification_token === 'string', 'Cryptographic token generated automatically');
assert(newProfile.email_verification_token!.length >= 32, 'Verification token has secure cryptographic length');
assert(typeof newProfile.email_verification_expires_at === 'string', 'Expiration timestamp is set');

// 2. Test Email Dispatch Function
const code = newProfile.email_verification_code!;
const token = newProfile.email_verification_token!;
sendVerificationEmail({
  to: testEmail,
  username: newProfile.username,
  code,
  token,
}).then((emailResult) => {
  assert(emailResult.success === true, 'sendVerificationEmail executes successfully');

  // 3. Test Verification with 6-Digit Code
  console.log('\n--- Testing 6-Digit Code Verification ---');
  // Test wrong code rejection
  const wrongRes = db.verifyEmailWithCode(newProfile.email, '000000');
  assert(wrongRes.success === false, 'Rejected incorrect 6-digit code');

  // Test valid code
  const codeRes = db.verifyEmailWithCode(newProfile.email, code);
  assert(codeRes.success === true, 'Successfully verified with 6-digit code');
  assert(codeRes.creditsAdded === 100, 'Unlocked and deposited exactly 100 Free Starter Credits');

  const verifiedUser = db.getProfileById(newProfile.id);
  assert(verifiedUser?.email_verified === true, 'Profile email_verified is now true');
  assert(verifiedUser?.welcome_bonus_claimed === true, 'welcome_bonus_claimed is marked true');
  assert(verifiedUser?.email_verification_code === undefined, 'Code cleared after successful verification');
  assert(verifiedUser?.email_verification_token === undefined, 'Token cleared after successful verification');

  const wallet = db.getWallet(newProfile.id);
  assert(wallet?.coin_balance === 100, 'Wallet balance accurately reflects 100 credits');

  // 4. Test 1-Click Secure Token Verification on a second test user
  console.log('\n--- Testing 1-Click Secure Token Verification ---');
  const user2Email = `token_tester_${Date.now()}@gmail.com`;
  const user2 = db.createProfile({
    id: `user-token-${Date.now()}`,
    username: `tuser_${Date.now()}`.slice(0, 15),
    display_name: 'Token Tester',
    bio: 'Testing 1-click token',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
    email: user2Email,
    email_verified: false,
    referral_code: 'REF' + (Date.now() + 1).toString().slice(-6),
    referred_by: null,
    welcome_bonus_claimed: false,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    website_url: 'https://tokentest.com',
    website_domain: 'tokentest.com',
    website_verified: false,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const token2 = user2.email_verification_token!;
  assert(Boolean(token2), 'User 2 received secure verification token');

  // Test invalid token
  const badTokenRes = db.verifyEmailWithToken('invalid_random_token_123');
  assert(badTokenRes.success === false, 'Rejected non-existent token');

  // Test valid token
  const tokenRes = db.verifyEmailWithToken(token2);
  assert(tokenRes.success === true, 'Successfully verified user 2 with 1-click token');
  assert(tokenRes.creditsAdded === 100, 'Unlocked 100 Free Starter Credits for user 2');

  const user2Verified = db.getProfileById(user2.id);
  assert(user2Verified?.email_verified === true, 'User 2 marked email_verified = true');

  // 5. Test Resend Verification Details
  console.log('\n--- Testing Resend Verification Code Generation ---');
  const user3 = db.createProfile({
    id: `user-resend-${Date.now()}`,
    username: `ruser_${Date.now()}`.slice(0, 15),
    display_name: 'Resend Tester',
    bio: 'Testing resend',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
    email: `resend_tester_${Date.now()}@gmail.com`,
    email_verified: false,
    referral_code: 'REF' + (Date.now() + 2).toString().slice(-6),
    referred_by: null,
    welcome_bonus_claimed: false,
    trust_score: 100,
    streak_count: 0,
    last_streak_at: null,
    website_url: 'https://resendsite.com',
    website_domain: 'resendsite.com',
    website_verified: false,
    is_suspended: false,
    role: 'user',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, 0);

  const initialCode = user3.email_verification_code;
  const newDetails = db.generateVerificationDetails(user3.id);
  assert(Boolean(newDetails), 'generateVerificationDetails generated new code/token');
  assert(newDetails?.code !== initialCode, 'New code generated with fresh random entropy');

  console.log(`\n================================================================`);
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log(`================================================================`);

  if (failed > 0) process.exit(1);
});
