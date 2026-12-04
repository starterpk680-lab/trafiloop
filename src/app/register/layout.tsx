import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Create Free Account — Claim 100 Starter Credits | TrafiLoop',
  description: 'Sign up for a free TrafiLoop.org creator account to claim 100 starter credits and start exchanging dwell-verified website traffic.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
