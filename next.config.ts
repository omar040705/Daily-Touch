import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Cache Components / Partial Prefetching are off on purpose: every page reads the session
  // cookie and queries the DB at request time, and the docs' patterns (server components call
  // queries.ts directly, redirect() in layouts) assume classic dynamic rendering.
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
