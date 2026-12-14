// Plain JavaScript on purpose: Hostinger's build servers run an older glibc,
// so Next falls back to its WebAssembly compiler, which cannot load a
// TypeScript next.config. A .mjs config needs no compiling.

/** Security headers sent with every response. */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ['@trafiloop/ui'],
  // Database drivers stay as plain Node modules instead of being bundled.
  serverExternalPackages: ['mariadb', '@prisma/adapter-mariadb'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
