import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store/app-context';

export const metadata: Metadata = {
  metadataBase: new URL('https://trafiloop.org'),
  title: {
    default: 'TrafiLoop — Real Traffic & Social Engagement Exchange Platform',
    template: '%s | TrafiLoop.org',
  },
  description:
    'The decentralized traffic and creator engagement exchange platform. Dwell-time verified website visitors, YouTube watch-time, Instagram and TikTok creator loops with 1:1 zero-coin reciprocal pools and escrow-backed credit campaigns.',
  keywords: [
    'traffic exchange',
    'website traffic exchange',
    'youtube watch exchange',
    'instagram engagement exchange',
    'tiktok views exchange',
    'dwell time verification',
    'real visitor traffic',
    'views for views',
    'organic creator engagement',
  ],
  authors: [{ name: 'TrafiLoop Engineering Team' }],
  creator: 'TrafiLoop.org',
  publisher: 'TrafiLoop.org',
  verification: {
    google: 'GSC-trafiloop-verify-token-2026-prod',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://trafiloop.org',
    siteName: 'TrafiLoop.org',
    title: 'TrafiLoop — Real Traffic & Social Engagement Exchange Platform',
    description:
      'Verified traffic exchange with active tab focus dwell enforcement, 1:1 zero-coin reciprocal loops, and credit-paid campaigns across Websites, YouTube, Instagram, and TikTok.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TrafiLoop.org — Verified Multi-Platform Traffic Exchange',
    description:
      'Decentralized traffic and engagement loops across 4 isolated channels with zero cross-contamination and active dwell time guards.',
  },
  alternates: {
    canonical: 'https://trafiloop.org',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdOrganization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TrafiLoop',
    url: 'https://trafiloop.org',
    logo: 'https://trafiloop.org/icon.png',
    foundingDate: '2026',
    description: 'Decentralized multi-platform traffic and creator engagement exchange platform.',
    sameAs: [
      'https://twitter.com/trafiloop',
      'https://github.com/trafiloop',
    ],
  };

  const jsonLdWebSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TrafiLoop',
    url: 'https://trafiloop.org',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://trafiloop.org/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const jsonLdSoftwareApp = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TrafiLoop Traffic Exchange',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const jsonLdSiteNavigation = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: 'Website Traffic Exchange',
        description: 'Verified website visitors with anti-bounce dwell time enforcement',
        url: 'https://trafiloop.org/website-traffic-exchange',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'YouTube Watch Exchange',
        description: 'YouTube watch-time, verified likes and subscriber loops',
        url: 'https://trafiloop.org/youtube-watch-exchange',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Instagram Engagement',
        description: 'Instagram real account post dwell, carousel views and follow loops',
        url: 'https://trafiloop.org/instagram-engagement',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: 'TikTok Creator Loops',
        description: 'TikTok video views and sequential watch-before-like exchange',
        url: 'https://trafiloop.org/tiktok-engagement',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'Free Traffic Credits',
        description: 'New user welcome bonus of 100 credits, daily streaks and referral rewards',
        url: 'https://trafiloop.org/free-credits',
      },
    ],
  };

  return (
    <html lang="en" className="dark">
      <head>
        {/* Dynamic Google Search Console Verification Meta Tag */}
        <meta name="google-site-verification" content="GSC-trafiloop-verify-token-2026-prod" />

        {/* Structured JSON-LD Schemas for Google Sitelinks & Knowledge Panel */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSoftwareApp) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSiteNavigation) }}
        />
      </head>
      <body className="antialiased min-h-screen bg-neutral-950 text-neutral-100 selection:bg-neutral-800 selection:text-neutral-100">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
