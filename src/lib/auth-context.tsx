'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Profile, Wallet, SocialAccount } from './types';

interface AuthContextType {
  user: Profile | null;
  wallet: Wallet | null;
  socialAccounts: SocialAccount[];
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    username: string,
    displayName: string,
    email: string,
    pass: string,
    refCode?: string,
    website?: string
  ) => Promise<{ success: boolean; error?: string; code?: string; email?: string }>;
  verifyEmail: (userId?: string) => Promise<{ success: boolean; error?: string; creditsAdded?: number }>;
  claimWelcomeBonus: () => Promise<{ success: boolean; error?: string; credits?: number }>;
  claimDailyStreak: () => Promise<{ success: boolean; error?: string; reward?: number; streakDay?: number }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateProfileData: (updates: Partial<Profile>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const res = await fetch('/api/auth/me', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setWallet(data.wallet);
        setSocialAccounts(data.socialAccounts || []);
      } else {
        setUser(null);
        setWallet(null);
        setSocialAccounts([]);
      }
    } catch (err) {
      console.error('Failed to load auth session:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const login = async (email: string, pass: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }
      setUser(data.user);
      setWallet(data.wallet);
      setSocialAccounts(data.socialAccounts || []);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error during login' };
    }
  };

  const register = async (
    username: string,
    displayName: string,
    email: string,
    pass: string,
    refCode?: string,
    website?: string
  ) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          displayName,
          email,
          password: pass,
          referralCode: refCode,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          error: data.error || 'Registration failed',
          code: data.code,
          email: data.email,
        };
      }
      setUser(data.user);
      setWallet(data.wallet);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error during registration' };
    }
  };

  const verifyEmail = async (userId?: string) => {
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId || user?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Verification failed' };
      }
      await fetchSession();
      return { success: true, creditsAdded: data.creditsAdded };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error during verification' };
    }
  };

  const claimWelcomeBonus = async () => {
    try {
      const res = await fetch('/api/rewards/welcome', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not claim welcome bonus' };
      }
      await fetchSession();
      return { success: true, credits: data.credits };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error claiming bonus' };
    }
  };

  const claimDailyStreak = async () => {
    try {
      const res = await fetch('/api/rewards/streak', {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Streak claim failed' };
      }
      await fetchSession();
      return { success: true, reward: data.reward, streakDay: data.streakDay };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Network error claiming streak' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/login', { method: 'DELETE' });
    } catch (err) {
      console.warn('Logout API call error:', err);
    }
    setUser(null);
    setWallet(null);
    setSocialAccounts([]);
    window.location.href = '/login';
  };

  const updateProfileData = async (updates: Partial<Profile>) => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        socialAccounts,
        loading,
        login,
        register,
        verifyEmail,
        claimWelcomeBonus,
        claimDailyStreak,
        logout,
        refreshUser: fetchSession,
        updateProfileData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
