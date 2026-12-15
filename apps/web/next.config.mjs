// Plain JavaScript on purpose: Hostinger's build servers run an older glibc,
// so Next falls back to its WebAssembly compiler, which cannot load a
// TypeScript next.config. A .mjs config needs no compiling.

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Hostinger writes the web app's environment variables to a .env file at the
// repository root, but Next only reads .env files from apps/web. Load the root
// file too, so the settings reach the running site. Variables already set in
// the process win, and a missing file is fine.
for (const file of ['../../.env', '../../.env.production']) {
  const path = fileURLToPath(new URL(file, import.meta.url));
  if (existsSync(path)) process.loadEnvFile(path);
}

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
