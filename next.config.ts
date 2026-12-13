import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // PGlite (embedded Postgres used when DATABASE_URL is unset) ships WASM; keep it out of the bundle.
  serverExternalPackages: ['@electric-sql/pglite'],
  poweredByHeader: false,
  // Short links used in marketing copy (see marketing/*.md).
  async redirects() {
    return [
      { source: '/start', destination: '/courses/ai-quickstart', permanent: false },
      { source: '/founding', destination: '/pricing', permanent: false },
      { source: '/refer', destination: '/dashboard', permanent: false },
      { source: '/verify/:id', destination: '/certificates/:id', permanent: true },
      { source: '/s/:id', destination: '/certificates/:id', permanent: true },
    ];
  },
};

export default nextConfig;
