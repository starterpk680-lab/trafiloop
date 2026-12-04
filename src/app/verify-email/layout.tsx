import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Verify Your Email | TrafiLoop',
  description: 'Verify your TrafiLoop.org email address to activate your account and claim 100 starter credits.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function VerifyEmailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
