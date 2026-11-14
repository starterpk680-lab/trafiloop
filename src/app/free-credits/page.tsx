import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  Flame, 
  Users, 
  Coins, 
  Gift, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata = {
  title: 'Free Traffic Credits, Daily Streaks & Referral Rewards',
  description:
    'Unlock 100 free starter credits upon real-email confirmation, maintain consecutive 7-day daily streaks, and earn +50 credits per verified creator referral on TrafiLoop.org.',
  alternates: {
    canonical: 'https://trafiloop.org/free-credits',
  },
};

export default function FreeCreditsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 text-center">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold text-neutral-300">
              <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
              <span>Free Starter Pack & Daily Multipliers</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-neutral-100">
              Earn Free Traffic & Social Credits Every Day
            </h1>

            <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              TrafiLoop provides multiple ways to earn free platform credits without spending real money. Get 100 credits upfront, claim daily streak chests, and earn referral commissions.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <Link
                href="/login?mode=signup"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Claim 100 Free Starter Credits</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3 Core Ways to Earn */}
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-neutral-800 bg-neutral-900/30">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* 1. Welcome Bonus */}
              <div className="p-8 rounded-3xl border border-neutral-800 bg-neutral-900/60 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                    <Gift className="w-6 h-6 text-neutral-300" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold uppercase text-neutral-400">
                      Step 1
                    </span>
                    <h3 className="text-lg font-black text-neutral-100">
                      100 Starter Credits
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Instantly unlocked upon confirming your real, non-disposable email address. Seed your first website campaign or YouTube watch queue immediately.
                  </p>
                </div>
                <div className="font-mono text-xs font-bold text-neutral-200 pt-2 border-t border-neutral-800">
                  Value: +100 Credits (1-Time)
                </div>
              </div>

              {/* 2. Daily Login Streak */}
              <div className="p-8 rounded-3xl border border-neutral-800 bg-neutral-900/60 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                    <Flame className="w-6 h-6 text-neutral-300" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold uppercase text-neutral-400">
                      Step 2
                    </span>
                    <h3 className="text-lg font-black text-neutral-100">
                      7-Day Daily Streaks
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Check in every day to claim escalating coin rewards (Day 1: +10, escalating up to the Day 7 Chest Bonus of +100 Credits).
                  </p>
                </div>
                <div className="font-mono text-xs font-bold text-neutral-200 pt-2 border-t border-neutral-800">
                  Total: Up to 240 Credits / Week
                </div>
              </div>

              {/* 3. Refer & Earn */}
              <div className="p-8 rounded-3xl border border-neutral-800 bg-neutral-900/60 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-800 border border-neutral-700 flex items-center justify-center">
                    <Users className="w-6 h-6 text-neutral-300" />
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold uppercase text-neutral-400">
                      Step 3
                    </span>
                    <h3 className="text-lg font-black text-neutral-100">
                      Refer & Earn Program
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Invite creators using your unique referral code. Once they verify their email and complete 5 exchange views, both you and your invitee receive +50 Credits.
                  </p>
                </div>
                <div className="font-mono text-xs font-bold text-neutral-200 pt-2 border-t border-neutral-800">
                  Reward: +50 Credits Per Friend
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
