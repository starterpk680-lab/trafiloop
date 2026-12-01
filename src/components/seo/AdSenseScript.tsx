'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';

interface AdSenseScriptProps {
  publisherId?: string;
  enabled?: boolean;
}

// Strictly allow AdSense ONLY on public, content-rich marketing & policy pages
// Never load on /app/* (dashboard, exchange, viewer) or /sys-admin/* to prevent IVT (Invalid Traffic) flags
const PUBLIC_ALLOWED_PREFIXES = [
  '/',
  '/how-it-works',
  '/dwell-time-protection',
  '/website-traffic-exchange',
  '/free-website-traffic',
  '/free-credits',
  '/blog',
  '/tools',
  '/terms',
  '/privacy',
  '/dmca',
  '/traffic-policy',
  '/block-domain',
  '/login',
  '/register',
];

export function AdSenseScript({ publisherId, enabled }: AdSenseScriptProps) {
  const pathname = usePathname();

  if (!enabled || !publisherId) {
    return null;
  }

  // Explicit safety block: never execute on active viewer, app screens, or admin console
  if (
    pathname.startsWith('/app') ||
    pathname.startsWith('/sys-admin') ||
    pathname.startsWith('/api')
  ) {
    return null;
  }

  // Confirm exact match or public marketing path
  const isAllowedPublicRoute = PUBLIC_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || (prefix !== '/' && pathname.startsWith(prefix))
  );

  if (!isAllowedPublicRoute) {
    return null;
  }

  return (
    <Script
      id="adsbygoogle-init"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
      crossOrigin="anonymous"
    />
  );
}
