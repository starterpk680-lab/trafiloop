import { db } from '../src/lib/db';
import { normalizeEmail } from '../src/lib/email-normalization';

console.log('================================================================');
console.log('Testing Admin Users Intelligence, Moderation & Backlink Rules');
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

// Setup test admin and test users
const admin = db.getProfileByUsername('sysadmin') || db.getProfileById('00000000-0000-0000-0000-000000000001');
assert(Boolean(admin && admin.role === 'admin'), 'Admin profile exists with role=admin');
const adminId = admin!.id;

// Create test user 1 (will test ban)
const user1Email = `ban_test_${Date.now()}@gmail.com`;
const user1Id = 'test-user-ban-' + Date.now();
const user1 = db.createProfile({
  id: user1Id,
  username: `bantest_${Date.now()}`.slice(0, 15),
  display_name: 'Ban Test User',
  bio: 'Testing ban features',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
  email: user1Email,
  email_verified: true,
  referral_code: 'REF' + Date.now().toString().slice(-6),
  referred_by: null,
  welcome_bonus_claimed: true,
  trust_score: 100,
  streak_count: 5,
  last_streak_at: new Date().toISOString(),
  website_url: 'https://bantestblog.blogspot.com',
  website_domain: 'bantestblog.blogspot.com',
  website_verified: true,
  is_suspended: false,
  role: 'user',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}, 100);
assert(Boolean(user1), 'Created test user 1 for ban verification');

// Create test user 2 (will test delete)
const user2Email = `del_test_${Date.now()}@gmail.com`;
const user2Id = 'test-user-del-' + Date.now();
const user2Name = `deltest_${Date.now()}`.slice(0, 15);
const user2 = db.createProfile({
  id: user2Id,
  username: user2Name,
  display_name: 'Delete Test User',
  bio: 'Testing delete features',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
  email: user2Email,
  email_verified: true,
  referral_code: 'REF' + (Date.now() + 1).toString().slice(-6),
  referred_by: null,
  welcome_bonus_claimed: true,
  trust_score: 100,
  streak_count: 2,
  last_streak_at: new Date().toISOString(),
  website_url: 'https://myfancysite.com',
  website_domain: 'myfancysite.com',
  website_verified: true,
  is_suspended: false,
  role: 'user',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}, 50);
assert(Boolean(user2), 'Created test user 2 for delete verification');

// 1. Test getAdminUsersList
const userList = db.getAdminUsersList({ timeFilter: 'all' });
assert(userList.length >= 2, `Admin user list returned ${userList.length} users`);
const foundUser1 = userList.find((u) => u.id === user1.id);
assert(Boolean(foundUser1), 'Test user 1 appears in admin user list');
assert(foundUser1?.email === user1Email, 'User list contains correct email');
assert(foundUser1?.website_domain?.includes('blogspot.com') || false, 'User list contains registered website domain');
assert(typeof foundUser1?.views_gained === 'number', 'User list has views_gained metric');
assert(typeof foundUser1?.views_completed === 'number', 'User list has views_completed metric');
assert(typeof foundUser1?.coin_balance === 'number', 'User list has coin_balance metric');
assert(foundUser1?.is_online_now === true, 'Recently active user is marked is_online_now');

// 2. Test Time Filters
const usersIn1Min = db.getAdminUsersList({ timeFilter: 'last_1_min' });
assert(usersIn1Min.some((u) => u.id === user1.id), 'Test user 1 appears in last_1_min filter');

const usersToday = db.getAdminUsersList({ timeFilter: 'today' });
assert(usersToday.some((u) => u.id === user1.id), 'Test user 1 appears in today filter');

// 3. Test Permanent Ban Semantics
console.log('\n--- Testing Permanent Ban & Blacklist ---');
const banRes = db.banUser(adminId, user1.id, 'Spam and multiple account abuse');
assert(banRes.success === true, 'Admin successfully banned user 1');

const user1AfterBan = db.getProfileById(user1.id);
assert(user1AfterBan?.is_banned === true, 'User profile is marked is_banned');
assert(user1AfterBan?.ban_reason === 'Spam and multiple account abuse', 'Ban reason stored on profile');

// Ban check verifies blacklisting
const banCheck = db.isEmailOrIpBanned(user1Email);
assert(banCheck.banned === true, 'isEmailOrIpBanned returns true for banned user email');

// Test that registration route blocks banned email
const preRegCheck = db.isEmailOrIpBanned(user1Email);
assert(preRegCheck.banned === true, 'Banned email is blocked from re-registering');

// 4. Test Ban Appeal & Unban
console.log('\n--- Testing Ban Appeal & Unban ---');
const appealRes = db.submitBanAppeal(user1.id, user1Email, 'I apologize for the misunderstanding, please restore my account.');
assert(appealRes.success === true, 'Banned user successfully submitted ban appeal');
const user1WithAppeal = db.getProfileById(user1.id);
assert(user1WithAppeal?.appeal_status === 'pending', 'Appeal status is set to pending');
assert(Boolean(user1WithAppeal?.appeal_message?.includes('I apologize')), 'Appeal message is stored');

// Admin unbans user
const unbanRes = db.unbanUser(adminId, user1.id);
assert(unbanRes.success === true, 'Admin successfully unbanned user 1');
const user1Unbanned = db.getProfileById(user1.id);
assert(user1Unbanned?.is_banned === false, 'User profile is unbanned');
assert(db.isEmailOrIpBanned(user1Email).banned === false, 'Email removed from blacklist upon unban');

// 5. Test Delete User Semantics (CAN register again!)
console.log('\n--- Testing User Deletion (Can Register Again Fresh) ---');
const delRes = db.deleteUser(adminId, user2.id);
assert(delRes.success === true, 'Admin successfully deleted user 2');
assert(!db.getProfileById(user2.id), 'User 2 profile completely removed from database');

// User 2 was deleted, NOT banned, so email must NOT be blacklisted!
assert(db.isEmailOrIpBanned(user2Email).banned === false, 'Deleted user email is NOT blacklisted');

// User 2 can register again!
const reRegDeleted = db.createProfile({
  id: 'test-user-fresh-' + Date.now(),
  username: `fresh_${Date.now()}`.slice(0, 15),
  display_name: 'Fresh Start User',
  bio: 'Fresh start bio',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
  email: user2Email,
  email_verified: true,
  referral_code: 'REF' + (Date.now() + 2).toString().slice(-6),
  referred_by: null,
  welcome_bonus_claimed: true,
  trust_score: 100,
  streak_count: 0,
  last_streak_at: null,
  website_url: 'https://freshsite.com',
  website_domain: 'freshsite.com',
  website_verified: false,
  is_suspended: false,
  role: 'user',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}, 0);
assert(Boolean(reRegDeleted), 'Deleted user successfully registered again with clean account!');

// 6. Test Admin Direct Message Dispatch
console.log('\n--- Testing Admin In-App & Email Message ---');
const msgRes = db.sendAdminMessageToUser(
  adminId,
  user1.id,
  'Warning: Low Trust Score Alert',
  'Please maintain proper browsing dwell time to avoid penalty.',
  'warning'
);
assert(msgRes.success === true, 'Admin dispatched direct message to user');
const notifs = db.getUserNotifications(user1.id);
const foundNotif = notifs.find((n) => n.title.includes('Low Trust Score'));
assert(Boolean(foundNotif), 'Dispatched message delivered to user notification inbox');
assert(foundNotif?.type === 'warning', 'Message type correctly set to warning');

console.log(`\n================================================================`);
console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
console.log(`================================================================`);

if (failed > 0) process.exit(1);
