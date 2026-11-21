'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { CreditLedgerItem } from '@/lib/types';
import { formatCoins, formatRelativeTime } from '@/lib/utils';
import { InlineError } from '@/components/ui/InlineError';
import { WebsiteVerificationCard } from '@/components/profile/WebsiteVerificationCard';
import { VerifiedAssetsManager } from '@/components/profile/VerifiedAssetsManager';
import {
  UserCheck,
  Camera,
  Mail,
  ShieldCheck,
  ShieldAlert,
  Coins,
  Search,
  CheckCircle2,
  Lock,
  Gift,
  Flame,
  History,
  RotateCw,
} from 'lucide-react';

export default function ProfileAndSecurityPage() {
  const { user, wallet, refreshUser, updateProfileData } = useAuth();
  const { success, error: toastError } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Form State
  const [username, setUsername] = useState(user?.username || '');
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ledger state
  const [ledger, setLedger] = useState<CreditLedgerItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loadingLedger, setLoadingLedger] = useState(true);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setDisplayName(user.display_name || user.username);
      setBio(user.bio || '');
    }
  }, [user]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toastError('File Too Large', 'Maximum profile picture size is 2MB.');
      return;
    }

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toastError('Invalid Format', 'Only JPEG, PNG, and WebP images are permitted.');
      return;
    }

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload/avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        toastError('Upload Failed', data.error || 'Failed to update avatar');
      } else {
        success('Avatar Updated!', 'Your new profile image has been saved.');
        await refreshUser();
      }
    } catch {
      toastError('Error', 'Avatar upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);

    try {
      const ok = await updateProfileData({
        username,
        display_name: displayName,
        bio,
      });

      if (ok) {
        success('Profile Saved', 'Your public information has been updated.');
      } else {
        setErrorMsg('Failed to update profile. Please verify username availability.');
      }
    } catch {
      setErrorMsg('An error occurred while saving profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-brand" />
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Profile & Security
          </h1>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
          Update your public profile, upload a custom avatar, and inspect your cryptographic credit ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Verification status */}
        <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-6 flex flex-col items-center text-center shadow-sm">
          <div className="relative group">
            <img
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/identicon/svg?seed=user'}
              alt={user?.username || 'Avatar'}
              className="w-28 h-28 rounded-full border-2 border-brand/50 object-cover shadow-xl"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute inset-0 rounded-full bg-black/60 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Camera className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">Change Photo</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />
          </div>

          <div className="space-y-1">
            <h3 className="font-black text-base text-slate-900 dark:text-white">{user?.display_name || user?.username}</h3>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">@{user?.username}</p>
          </div>

          <div className="w-full space-y-2 pt-2 border-t border-slate-100 dark:border-white/5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Email Status</span>
              {user?.email_verified ? (
                <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              ) : (
                <span className="text-amber-700 dark:text-amber-400 font-bold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Unverified
                </span>
              )}
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Trust Score</span>
              <span className="font-black text-slate-900 dark:text-white tabular-nums">{user?.trust_score || 100} / 100</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Referral Code</span>
              <span className="font-mono font-bold text-brand">{user?.referral_code}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editable Profile Fields Form */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
          <h3 className="font-black text-base text-slate-900 dark:text-white">Public Profile Settings</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
              />
              <span className="text-[10px] text-slate-500">
                Letters, numbers, and underscores only. Must be unique across the platform.
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300">Bio / About You</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 200))}
                rows={3}
                placeholder="Tech blogger, YouTube creator, digital architect..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand resize-none"
              />
              <span className="text-[10px] text-slate-500 text-right block">
                {bio.length} / 200 characters
              </span>
            </div>

            <div className="space-y-1.5 opacity-80">
              <label className="font-bold text-slate-700 dark:text-slate-300">Registered Email</label>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-100 dark:bg-obsidian-canvas/50 text-slate-500 font-mono cursor-not-allowed"
                />
              </div>
            </div>

            <InlineError message={errorMsg} />

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all"
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Website & Social Asset Ownership Verification */}
      <VerifiedAssetsManager />
      <WebsiteVerificationCard />

      {/* Credit Ledger Section */}
      <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Cryptographic Credit Ledger</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
              Append-only audit trail of every coin earned, locked in escrow, or released.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter transactions..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas overflow-hidden">
          <div className="p-4 text-center text-xs text-slate-600 dark:text-slate-400">
            {ledger.length === 0 ? (
              <div className="py-6 space-y-1">
                <Coins className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="font-bold text-slate-800 dark:text-slate-300">Initial Ledger Registered</p>
                <p className="text-[11px] text-slate-500 font-medium">
                  Transaction entries will populate in real time as you complete exchange sessions or launch campaigns.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
