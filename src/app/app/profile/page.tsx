'use client';

import React, { useState } from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  Mail, 
  CheckCircle2, 
  AlertTriangle, 
  Coins, 
  Clock, 
  Save 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { AvatarUpload } from '@/components/avatar-upload';
import { formatCoins } from '@/lib/utils';

export default function ProfilePage() {
  const { currentUser, updateProfile, creditLedger, confirmUserEmail } = useApp();

  const [displayName, setDisplayName] = useState(currentUser?.display_name || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const res = updateProfile({
      displayName: displayName.trim(),
      username: username.trim(),
      bio: bio.trim(),
    });

    if (res.success) {
      setFeedback({ type: 'success', text: 'Profile details saved successfully.' });
      setTimeout(() => setFeedback(null), 4000);
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to update profile.' });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <UserCheck className="w-7 h-7 text-neutral-900 dark:text-neutral-100" />
            <span>Profile & Security</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your account identity, upload custom avatars, and audit your complete credit ledger transaction logs.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs font-bold px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 self-start md:self-auto">
          <ShieldCheck className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
          <span>Trust Score: {currentUser.trust_score}/100</span>
        </div>
      </div>

      {/* 1. Custom Avatar Upload Section */}
      <AvatarUpload />

      {/* 2. Editable Profile Form */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-5">
        <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
          Account Details & Preferences
        </h3>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Unique Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs font-mono focus:ring-1 focus:ring-neutral-400"
              />
              <p className="text-[10px] text-neutral-500">
                3-24 characters (letters, numbers, underscores).
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Creator Bio / Tagline
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other creators about your projects, YouTube channel, or website..."
              className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-xs focus:ring-1 focus:ring-neutral-400"
            />
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-neutral-500" />
              <div>
                <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Registered Email Address:
                </span>{' '}
                <span className="font-mono text-neutral-600 dark:text-neutral-400">
                  {currentUser.email}
                </span>
              </div>
            </div>

            {currentUser.welcome_bonus_claimed ? (
              <span className="inline-flex items-center gap-1 font-bold text-neutral-800 dark:text-neutral-200 bg-neutral-200 dark:bg-neutral-800 px-2.5 py-1 rounded-full text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Real Email Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={() => confirmUserEmail(currentUser.id)}
                className="px-3 py-1 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
              >
                Verify Now (+100 Starter Credits)
              </button>
            )}
          </div>

          {feedback && (
            <div className={`text-xs p-3 rounded-xl border flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-neutral-900 dark:text-neutral-100'
                : 'border-neutral-300 dark:border-neutral-700 bg-neutral-200/50 dark:bg-neutral-800/50 text-neutral-900 dark:text-neutral-100'
            }`}>
              {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-neutral-100 dark:text-neutral-900 font-bold text-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>

      {/* 3. Immutable Credit Ledger Table */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/50 dark:bg-neutral-900/50 space-y-4">
        <div>
          <h3 className="font-extrabold text-base text-neutral-900 dark:text-neutral-100">
            Immutable Credit Ledger Audit Trail
          </h3>
          <p className="text-xs text-neutral-500">
            Every coin transaction is recorded with cryptographic balance-after snapshots. Client writes are forbidden at the RLS layer.
          </p>
        </div>

        {creditLedger.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500">
            No transactions in ledger yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-mono">
                  <th className="py-2.5 px-3">Transaction ID</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Balance After</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800/60">
                {creditLedger.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30">
                    <td className="py-3 px-3 font-mono text-neutral-500 text-[11px]">
                      {item.id}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold uppercase tracking-wider font-mono text-[10px] px-2 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                        {item.transaction_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      <span className={item.amount > 0 ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'}>
                        {item.amount > 0 ? `+${item.amount}` : item.amount}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-neutral-600 dark:text-neutral-400">
                      {formatCoins(item.balance_after)} c
                    </td>
                    <td className="py-3 px-3 text-neutral-500 font-mono text-[11px]">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
