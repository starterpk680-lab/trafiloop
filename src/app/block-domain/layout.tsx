import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Domain Opt-Out & Exclusion Blocklist — TrafiLoop.org',
  description:
    'Webmasters and website owners can immediately opt out and block their domain from appearing in the TrafiLoop.org exchange network.',
  alternates: {
    canonical: 'https://trafiloop.org/block-domain',
  },
};

export default function BlockDomainLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
