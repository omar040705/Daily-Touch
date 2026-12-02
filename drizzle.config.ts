import './src/db/load-env';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  // Migrations use the direct connection (port 5432), not the pooler.
  dbCredentials: { url: process.env.DIRECT_URL! },
  // Supabase owns the auth/storage schemas; only manage public.
  schemaFilter: ['public'],
  strict: true,
  verbose: true,
});
