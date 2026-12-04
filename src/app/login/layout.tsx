import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Publisher Sign In | TrafiLoop',
  description: 'Sign in to your TrafiLoop.org account to manage website discovery campaigns and view exchange credits.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
