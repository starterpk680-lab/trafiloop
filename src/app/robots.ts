import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/app/', '/api/', '/sys-admin/'],
      },
    ],
    sitemap: 'https://trafiloop.org/sitemap.xml',
    host: 'https://trafiloop.org',
  };
}
