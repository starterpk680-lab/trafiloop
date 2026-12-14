import type { NextConfig } from 'next';

import path from 'node:path';

const apiOrigin = process.env['API_INTERNAL_URL'] ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  // Self-contained server bundle for the production Docker image.
  output: 'standalone',
  // Trace files from the monorepo root so workspace packages land in the bundle.
  outputFileTracingRoot: path.join(import.meta.dirname, '../..'),
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ['@trafiloop/ui'],
  async rewrites() {
    // In production Nginx sends /api/* to the API. In development Next does it,
    // so the browser always talks to one origin and cookies stay on one host.
    if (process.env['NODE_ENV'] === 'production') return [];
    return [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
