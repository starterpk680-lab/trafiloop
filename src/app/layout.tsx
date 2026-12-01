import type { Metadata, Viewport } from 'next';
import './globals.css';
import { db } from '@/lib/db';
import { APP_CONFIG } from '@/lib/constants';
import { ThemeProvider } from '@/lib/theme-context';
import { ToastProvider } from '@/lib/toast-context';
import { AuthProvider } from '@/lib/auth-context';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSenseScript } from '@/components/seo/AdSenseScript';
import { cleanGscToken } from '@/lib/utils';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export async function generateMetadata(): Promise<Metadata> {
  const integrations = db.getSiteIntegrations();
  const rawGsc = integrations.google_site_verification_tag || 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';
  const gscVerification = cleanGscToken(rawGsc) || 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';

  return {
    metadataBase: new URL(APP_CONFIG.domain),
    title: {
      default: 'TrafiLoop — Peer-to-Peer Website & Creator Discovery Platform',
      template: '%s | TrafiLoop',
    },
    description: APP_CONFIG.description,
    keywords: [
      'free traffic exchange',
      'website traffic exchange',
      'traffic exchange websites',
      'free website traffic',
      'exchange website visitors',
      'traffic exchange platform',
      'website visitor exchange',
      'free hits exchange',
      'traffic exchange service',
      'get free website hits',
      'increase website visitors free',
      'free website promotion',
      'how to get more website traffic',
      'best free traffic exchange sites',
      'free traffic exchange for beginners',
      'creator discovery platform',
      'trafiloop',
    ],
    authors: [{ name: 'TrafiLoop Engineering Team' }],
    creator: 'TrafiLoop',
    publisher: 'TrafiLoop',
    alternates: {
      canonical: 'https://trafiloop.org/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: APP_CONFIG.domain,
      siteName: 'TrafiLoop',
      title: 'TrafiLoop — Peer-to-Peer Website & Creator Discovery Platform',
      description: APP_CONFIG.description,
      images: [
        {
          url: `${APP_CONFIG.domain}/og-preview.png`,
          width: 1200,
          height: 630,
          alt: 'TrafiLoop Creator Discovery Platform',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'TrafiLoop — Peer-to-Peer Website & Creator Discovery Platform',
      description: APP_CONFIG.description,
      creator: '@trafiloop',
      images: [`${APP_CONFIG.domain}/og-preview.png`],
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/icon.png', sizes: '48x48', type: 'image/png' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
      shortcut: ['/favicon.ico'],
    },
    manifest: '/site.webmanifest',
    verification: {
      google: gscVerification || undefined,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const integrations = db.getSiteIntegrations();
  const rawGsc = integrations.google_site_verification_tag || 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';
  const gscToken = cleanGscToken(rawGsc) || 'd5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Canonical Root URL for Google Site Names & Deduplication */}
        <link rel="canonical" href="https://trafiloop.org/" />

        {/* Explicit Open Graph & Google Site Name Signals */}
        <meta property="og:site_name" content="TrafiLoop" />

        {/* Dynamic Google Search Console HTML Meta Tag Injection */}
        {gscToken && (
          <meta
            name="google-site-verification"
            content={gscToken}
          />
        )}

        {/* Branded Favicon for Google Search & Browsers */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="48x48" href="/icon.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Structured JSON-LD Schemas for Google Sitelinks */}
        <JsonLd />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-slate-100 antialiased selection:bg-brand selection:text-white transition-colors duration-150">
        {/* Route-Isolated Google AdSense Injection (Strictly Excluded on /app/*, /sys-admin/*, and Viewer) */}
        <AdSenseScript
          publisherId={integrations.google_adsense_publisher_id}
          enabled={integrations.adsense_enabled}
        />
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
