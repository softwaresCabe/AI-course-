import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const nextConfig: NextConfig = {
  // PGlite (embedded Postgres used when DATABASE_URL is unset) ships WASM; keep it out of the bundle.
  serverExternalPackages: ['@electric-sql/pglite'],
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'same-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
  // Self-contained server bundle for the Docker image (see Dockerfile / fly.toml).
  output: 'standalone',
  // Short links used in marketing copy (see marketing/*.md).
  async redirects() {
    return [
      { source: '/start', destination: '/courses/ai-quickstart', permanent: false },
      { source: '/refer', destination: '/dashboard', permanent: false },
      { source: '/verify/:id', destination: '/certificates/:id', permanent: true },
      { source: '/s/:id', destination: '/certificates/:id', permanent: true },
    ];
  },
};

// Uploads source maps to Sentry (cabesoftwares/wrenstep) so production stack traces
// show real file names and lines. Only runs when SENTRY_AUTH_TOKEN is present at
// build time (a Docker build secret on Fly, see Dockerfile); without it the build
// skips the upload. Client source maps are deleted after upload, never served.
export default withSentryConfig(nextConfig, {
  org: 'cabesoftwares',
  project: 'wrenstep',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  release: { name: process.env.SENTRY_RELEASE || undefined },
  silent: !process.env.CI,
  telemetry: false,
});
