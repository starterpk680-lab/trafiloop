import type { Metadata, Viewport } from 'next';
import './globals.css';
import { db } from '@/lib/db';
import { APP_CONFIG } from '@/lib/constants';
import { ThemeProvider } from '@/lib/theme-context';
import { ToastProvider } from '@/lib/toast-context';
import { AuthProvider } from '@/lib/auth-context';
import { SiteJsonLd } from '@/components/seo/JsonLd';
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
    title: 'TrafiLoop — Peer-to-Peer Website & Creator Discovery Platform',
    description: APP_CONFIG.description,
    authors: [{ name: 'TrafiLoop Engineering Team' }],
    creator: 'TrafiLoop',
    publisher: 'TrafiLoop',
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
      siteName: 'TrafiLoop',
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

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Site-wide Organization & WebSite JSON-LD */}
        <SiteJsonLd />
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
