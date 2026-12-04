import React from 'react';
import { APP_CONFIG } from '@/lib/constants';

export function SiteJsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://trafiloop.org/#organization',
    name: 'TrafiLoop',
    legalName: 'TrafiLoop.org',
    url: 'https://trafiloop.org/',
    logo: {
      '@type': 'ImageObject',
      url: 'https://trafiloop.org/icon-512.png',
      width: 512,
      height: 512,
    },
    image: 'https://trafiloop.org/icon-512.png',
    description: APP_CONFIG.description,
    disambiguatingDescription: 'TrafiLoop.org is an authentic peer-to-peer website, YouTube, and creator discovery platform. It is an independent web application for creators.',
    foundingDate: '2026',
    brand: {
      '@type': 'Brand',
      name: 'TrafiLoop',
      slogan: 'Real Human Website Traffic Exchange • Pure Dwell Time',
      logo: 'https://trafiloop.org/icon-512.png',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'admin@trafiloop.org',
      contactType: 'customer service',
      availableLanguage: ['English'],
    },
    knowsAbout: [
      'Free Traffic Exchange',
      'Website Traffic Exchange',
      'Free Website Traffic',
      'Exchange Website Visitors',
      'Website Visitor Exchange',
      'Free Website Promotion',
      'Website Discovery',
      'Search Engine Optimization',
      'Creator Discovery Platform',
      'Active-Tab Dwell Verification',
    ],
    sameAs: [
      'https://twitter.com/trafiloop',
      'https://github.com/trafiloop',
    ],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://trafiloop.org/#website',
    url: 'https://trafiloop.org/',
    name: 'TrafiLoop',
    alternateName: ['TrafiLoop.org', 'trafiloop', 'Trafiloop'],
    description: APP_CONFIG.description,
    publisher: {
      '@id': 'https://trafiloop.org/#organization',
    },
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
    </>
  );
}

export function JsonLd() {
  const softwareApplicationSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'TrafiLoop Creator Discovery Platform',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Marketing & Website Traffic Exchange',
    operatingSystem: 'All Modern Web Browsers',
    url: 'https://trafiloop.org',
    featureList: [
      'Peer-to-Peer Website Traffic Exchange',
      'Anti-Bounce Active-Tab Dwell Protection (15s to 180s)',
      '1:1 Reciprocal Loop Traffic Sharing',
      'YouTube Watch & Engagement Discovery',
      'Bot & Fraud Circuit Breakers',
      'Free Starter Credits & Streaks',
    ],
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

  const sitelinksSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'SiteNavigationElement',
        position: 1,
        name: 'Website Traffic Exchange',
        description: 'Peer-to-peer web discovery and reciprocal visit loop with active dwell time.',
        url: 'https://trafiloop.org/website-traffic-exchange',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 2,
        name: 'Free Website Traffic',
        description: 'Get free website visitors without advertising using 1:1 reciprocal exchange and free starter credits.',
        url: 'https://trafiloop.org/free-website-traffic',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 3,
        name: 'Free Marketing Tools',
        description: 'Free UTM link builder, CPM/CPC/CTR calculators, and website traffic estimator.',
        url: 'https://trafiloop.org/tools',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 4,
        name: 'Traffic & SEO Growth Blog',
        description: 'Guides on free traffic exchange, how to promote a website for free, and beginner SEO tips.',
        url: 'https://trafiloop.org/blog',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 5,
        name: 'How It Works',
        description: 'Learn how credits, dwell-time verification, and discovery campaigns work.',
        url: 'https://trafiloop.org/how-it-works',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 6,
        name: 'Free Credits & Rewards',
        description: 'Claim your 100 welcome bonus credits and daily login streak rewards.',
        url: 'https://trafiloop.org/free-credits',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 7,
        name: 'Dwell-Time Protection',
        description: 'Active-tab visibility monitoring ensuring authentic visitor attention.',
        url: 'https://trafiloop.org/dwell-time-protection',
      },
      {
        '@type': 'SiteNavigationElement',
        position: 8,
        name: 'Traffic & Compliance Policy',
        description: 'Strict guidelines protecting publisher safety and prohibiting invalid traffic.',
        url: 'https://trafiloop.org/traffic-policy',
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is TrafiLoop.org?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'TrafiLoop.org is an authentic peer-to-peer website, YouTube, and creator discovery platform. Creators discover each other\'s content, earn credits through verified dwell-time engagement, and launch discovery campaigns.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does dwell-time verification work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'TrafiLoop requires viewers to actively stay on content for a set duration (15s to 180s). The platform uses the HTML5 Page Visibility API and server heartbeats to ensure engagement is genuine and focused.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between 1:1 Reciprocal and Credit-Paid campaigns?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'In 1:1 Reciprocal mode, viewing a creator\'s website earns an automatic return visit from another creator at zero coin cost. In Credit-Paid mode, you spend earned credits to receive on-demand discovery visits.',
        },
      },
      {
        '@type': 'Question',
        name: 'What types of content can be shared on TrafiLoop?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'TrafiLoop supports verified websites, blogs (including Blogger and WordPress), custom domains, YouTube channels, and social media creator profiles that comply with platform safety policies.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I earn free credits on TrafiLoop?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Newly registered users with verified emails receive 100 Free Starter Credits. You can also earn credits by discovering content, claiming daily login streaks, or inviting fellow creators.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is TrafiLoop a free traffic exchange for beginners?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Beginners can launch a website traffic exchange campaign in under 60 seconds with 100 free credits or use the zero-cost 1:1 visitor exchange loop to get free website hits without advertising.',
        },
      },
      {
        '@type': 'Question',
        name: 'How is TrafiLoop different from an automatic traffic exchange?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Legacy automatic traffic exchanges use instant 2-second hidden tabs that inflate bounce rates. TrafiLoop enforces real human focus via active-tab monitoring and 15s–180s server heartbeats.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sitelinksSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
