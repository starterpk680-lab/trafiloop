export const APP_CONFIG = {
  name: 'TrafiLoop.org',
  domain: 'https://trafiloop.org',
  tagline: 'High-Retention Website Traffic Exchange & Organic Dwell-Time Network',
  description:
    'Exchange 100% human, dwell-time verified website visitors with anti-bounce protection. Boost organic search metrics, time on page, and AdSense impressions with zero bots.',
  welcomeBonusCredits: 100,
  referralBonusInviter: 50,
  referralBonusInvitee: 25,
  referralRequiredViews: 5,
  minDurationSec: 15,
  maxDurationSec: 300,
  durations: [15, 30, 45, 60, 90, 120, 180],
  costMultiplierPerSec: 0.5, // 30s stay = 15 credits
};

export const PLATFORM_INFO: Record<string, {
  id: string;
  name: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  description: string;
  testUrl?: string;
}> = {
  website: {
    id: 'website',
    name: 'Website Traffic',
    badgeColor: '#0EA5E9',
    badgeBg: 'rgba(14, 165, 233, 0.12)',
    badgeBorder: 'rgba(14, 165, 233, 0.25)',
    description: 'Real browser visitors, active-tab dwell verification, anti-bounce protection.',
    testUrl: 'https://oklaablog.blogspot.com/',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    badgeColor: '#EF4444',
    badgeBg: 'rgba(239, 68, 68, 0.12)',
    badgeBorder: 'rgba(239, 68, 68, 0.25)',
    description: 'YouTube Channel Loops (Archived)',
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    badgeColor: '#EC4899',
    badgeBg: 'rgba(236, 72, 153, 0.12)',
    badgeBorder: 'rgba(236, 72, 153, 0.25)',
    description: 'Instagram Engagement (Archived)',
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    badgeColor: '#14B8A6',
    badgeBg: 'rgba(20, 184, 166, 0.12)',
    badgeBorder: 'rgba(20, 184, 166, 0.25)',
    description: 'TikTok Loops (Archived)',
  },
};

export const STREAK_REWARDS = [
  { day: 1, credits: 10, label: 'Day 1' },
  { day: 2, credits: 15, label: 'Day 2' },
  { day: 3, credits: 20, label: 'Day 3' },
  { day: 4, credits: 25, label: 'Day 4' },
  { day: 5, credits: 35, label: 'Day 5' },
  { day: 6, credits: 50, label: 'Day 6' },
  { day: 7, credits: 75, label: 'Day 7 Jackpot' },
];
