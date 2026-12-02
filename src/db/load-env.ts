// Loads .env.local (then .env) for scripts that run outside Next.js: drizzle-kit and the seeds.
// Import this first, before anything that reads process.env.
import { config } from 'dotenv';

config({ path: '.env.local', quiet: true });
config({ path: '.env', quiet: true });
