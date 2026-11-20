import React from 'react';
import { APP_CONFIG } from '@/lib/constants';

export function JsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${APP_CONFIG.domain}/#organization`,
    name: 'TrafiLoop',
    url: APP_CONFIG.domain,
    logo: `${APP_CONFIG.domain}/icons/logo.png`,
    description: APP_CONFIG.description,
    sameAs: [
      'https://twitter.com/trafiloop',
      'https://github.com/trafiloop',
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${APP_CONFIG.domain}/#website`,
    url: APP_CONFIG.domain,
    name: 'TrafiLoop.org',
    description: APP_CONFIG.description,
    publisher: {
      '@id': `${APP_CONFIG.domain}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${APP_CONFIG.domain}/website-traffic-exchange?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const softwareApplicationSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TrafiLoop Website Traffic Exchange',
    operatingSystem: 'All Modern Web Browsers',
    applicationCategory: 'BusinessApplication',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '1580',
    },
  };

  const siteNavigationSchema = {
    '@context': 'https://schema.org',
    '@type': 'SiteNavigationElement',
    name: [
      'Website Traffic Exchange',
      'How It Works',
      'Anti-Bounce Dwell Protection',
      'Free Credits & Rewards',
      '1:1 Reciprocal Loop',
      'Visit to Earn Queue',
      'My Website Campaigns',
    ],
    url: [
      `${APP_CONFIG.domain}/website-traffic-exchange`,
      `${APP_CONFIG.domain}/how-it-works`,
      `${APP_CONFIG.domain}/dwell-time-protection`,
      `${APP_CONFIG.domain}/free-credits`,
      `${APP_CONFIG.domain}/app/views-for-views`,
      `${APP_CONFIG.domain}/app/watch`,
      `${APP_CONFIG.domain}/app/campaigns`,
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: APP_CONFIG.domain,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Website Traffic Exchange',
        item: `${APP_CONFIG.domain}/website-traffic-exchange`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'How It Works',
        item: `${APP_CONFIG.domain}/how-it-works`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'Anti-Bounce Dwell Protection',
        item: `${APP_CONFIG.domain}/dwell-time-protection`,
      },
      {
        '@type': 'ListItem',
        position: 5,
        name: 'Free Credits',
        item: `${APP_CONFIG.domain}/free-credits`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is TrafiLoop website traffic exchange safe for Google AdSense?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Traditional traffic exchanges frame websites inside restrictive iframes where Google AdSense intentionally disables ads or flags suspicious framing. TrafiLoop includes a dedicated top-level companion window mode where your site renders normally in the active browser with full JavaScript execution, viewability metrics, and valid ad impressions.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does anti-bounce dwell time help my search engine rankings?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Search engines like Google track Average Session Duration and Bounce Rate through Chrome browser telemetry and Google Analytics. When visitors immediately leave a site within 1 to 2 seconds, Google detects poor content quality. TrafiLoop enforces 15s to 180s of active focus, signaling high visitor engagement to search algorithms.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between 1:1 Reciprocal and Credit-Paid campaigns?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'In 1:1 Reciprocal mode (Views-for-Views), every website you view earns you a direct return visit from another webmaster at zero coin cost. In Credit-Paid mode, you spend earned credits (from viewing sites or referrals) to receive immediate on-demand visitors without waiting for a direct 1:1 match.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I promote Blogger, WordPress, and custom domain sites?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! TrafiLoop seamlessly supports Blogspot/Blogger publications, custom WordPress installations, Shopify stores, Substack publications, Webflow pages, and custom domain portfolio sites.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does active-tab focus monitoring prevent cheating?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The TrafiLoop viewer binds directly to the HTML5 Page Visibility API and browser window focus events. If a user switches to another tab, minimizes the window, or leaves, the countdown pauses instantly. Credits are only released when the full duration is verified by server-side heartbeats.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I get free starter credits to test TrafiLoop?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Every newly registered user with a verified email automatically receives 100 Free Starter Credits instantly added to their balance. You can also claim daily login streak rewards and earn 50 bonus credits per referred creator.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
