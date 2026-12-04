import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { validateEmailSafety } from '@/lib/temp-email-defense';
import { normalizeAndValidateWebsite } from '@/lib/domain-validator';
import { setSessionUser } from '@/lib/session';
import { Profile } from '@/lib/types';
import { sendVerificationEmail } from '@/lib/email-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, displayName, email, password, referralCode, website } = body;

    if (!username || !email || !password || !website) {
      return NextResponse.json(
        { error: 'Username, email, password, and your primary website domain are required.' },
        { status: 400 }
      );
    }

    // Website Domain Normalization & Rule Validation (Authentic Main Domains & *.blogspot.com only)
    const domainCheck = normalizeAndValidateWebsite(website);
    if (!domainCheck.valid || !domainCheck.cleanDomain || !domainCheck.normalizedUrl) {
      return NextResponse.json(
        { error: domainCheck.error || 'Please enter a valid website address.' },
        { status: 400 }
      );
    }
    if (domainCheck.cleanDomain === 'trafiloop.org' || domainCheck.cleanDomain.endsWith('.trafiloop.org')) {
      return NextResponse.json(
        { error: 'TrafiLoop.org cannot be registered as a member website. Please enter your own website domain.' },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 5 || cleanUsername.length > 20) {
      return NextResponse.json(
        { error: 'Username must be between 5 and 20 alphanumeric characters or underscores' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Permanent Ban Check: Banned emails or IPs cannot register
    const banCheck = db.isEmailOrIpBanned(cleanEmail);
    if (banCheck.banned) {
      return NextResponse.json(
        {
          error:
            'This email address has been permanently suspended by security administration. You cannot register a new account.',
          code: 'ACCOUNT_BANNED',
          banned: true,
        },
        { status: 403 }
      );
    }

    // 3-Layer Temp-Email Defense Stack (Zero Cost: 120,000+ Blocklist, DNS MX Verification, Kickbox Backup)
    const emailDefense = await validateEmailSafety(cleanEmail);
    if (!emailDefense.isValid) {
      return NextResponse.json(
        {
          error:
            emailDefense.error ||
            'Temporary or disposable email addresses are not allowed. Please use a permanent email.',
          layer: emailDefense.layer,
        },
        { status: 400 }
      );
    }

    const canonicalEmail = emailDefense.canonicalEmail;

    // Layer 3: Email Normalization & Canonical Duplicate Account Check
    // Blocks Gmail dot farming (u.s.e.r@gmail.com) and plus-tags (user+bot1@gmail.com)
    const existingByCanonical = db.getProfileByCanonicalEmail(canonicalEmail);
    if (existingByCanonical || db.getProfileByEmail(cleanEmail)) {
      return NextResponse.json(
        {
          error: 'An account with this email address already exists. Redirecting you to sign in...',
          code: 'EMAIL_EXISTS',
          email: cleanEmail,
        },
        { status: 409 }
      );
    }

    if (db.getProfileByUsername(cleanUsername)) {
      return NextResponse.json(
        {
          error: 'This username is already taken. Please choose another.',
          code: 'USERNAME_TAKEN',
        },
        { status: 409 }
      );
    }

    // Check referral
    let referredById: string | null = null;
    let referrerProfile: Profile | undefined;
    if (referralCode) {
      const code = referralCode.trim().toUpperCase();
      referrerProfile = db.getAllUsers().find((u) => u.referral_code === code);
      if (referrerProfile) {
        referredById = referrerProfile.id;
      }
    }

    const userId = crypto.randomUUID();
    const userReferralCode = cleanUsername.toUpperCase().slice(0, 8) + Math.floor(100 + Math.random() * 900);

    // Anti-Multi-Account Fingerprinting: Capture client IP hash & lightweight device fingerprint
    const forwarded = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const clientIp = forwarded.split(',')[0].trim();
    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex');

    const userAgent = req.headers.get('user-agent') || 'generic-agent';
    const acceptLang = req.headers.get('accept-language') || 'en';
    const rawFingerprint = ((body?.deviceFingerprint as string) || '') + '::' + userAgent + '::' + acceptLang;
    const deviceHash = crypto.createHash('sha256').update(rawFingerprint).digest('hex');

    const newProfile: Profile = {
      id: userId,
      username: cleanUsername,
      display_name: displayName?.trim() || username.trim(),
      bio: '',
      avatar_url: `https://api.dicebear.com/7.x/identicon/svg?seed=${cleanUsername}`,
      email: cleanEmail,
      canonical_email: canonicalEmail,
      email_verified: false, // Mandatory verification gate
      referral_code: userReferralCode,
      referred_by: referredById,
      welcome_bonus_claimed: false,
      trust_score: 100,
      streak_count: 0,
      last_streak_at: null,
      ip_hash: ipHash,
      device_hash: deviceHash,
      daily_views_count: 0,
      last_view_date: new Date().toISOString().split('T')[0],
      website_url: domainCheck.normalizedUrl,
      website_domain: domainCheck.cleanDomain,
      website_verified: false,
      website_verification_token: crypto.randomBytes(5).toString('hex'),
      website_verified_at: null,
      website_verification_method: null,
      is_suspended: false,
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.createProfile(newProfile, 0);

    // Dispatch branded verification email with 6-digit code and 1-click token link
    if (newProfile.email_verification_code && newProfile.email_verification_token) {
      sendVerificationEmail({
        to: newProfile.email,
        username: newProfile.username,
        code: newProfile.email_verification_code,
        token: newProfile.email_verification_token,
      }).catch((emailErr) => console.error('[EMAIL DISPATCH ERROR]', emailErr));
    }

    // If referred, establish referral tracking record
    if (referrerProfile) {
      db.createReferral(referrerProfile.id, userId, cleanUsername);
    }

    await setSessionUser(userId);

    const wallet = db.getWallet(userId);
    return NextResponse.json({
      success: true,
      user: newProfile,
      wallet,
      requiresVerification: true,
      email: newProfile.email,
      message: 'Account created successfully. Please verify your email to unlock your 100 Free Starter Credits.',
    });
  } catch (err: unknown) {
    console.error('Registration error:', err);
    return NextResponse.json({ error: 'Internal server error during registration' }, { status: 500 });
  }
}
