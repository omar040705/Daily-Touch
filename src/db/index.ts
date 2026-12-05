import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// One pool per function instance, reused across requests (and across hot reloads in dev).
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  const pool = new Pool({
    // On Vercel this must be the Supabase transaction pooler (port 6543). pg uses unnamed
    // prepared statements, which that pooler supports.
    connectionString: process.env.DATABASE_URL,
    max: 5,
    // Close idle connections quickly so none are left open while Vercel suspends the instance.
    idleTimeoutMillis: 5_000,
    // A dead socket fails in seconds instead of hanging until the 300s function timeout.
    connectionTimeoutMillis: 5_000,
    query_timeout: 10_000,
  });
  // An idle client dropped by the pooler emits an error; without a listener it crashes the process.
  pool.on('error', (err) => console.error('Idle Postgres client error:', err.message));
  // Keeps the instance alive until idle connections close, so it never suspends holding one.
  // Does nothing outside Vercel (local dev, seeds).
  attachDatabasePool(pool);
  return pool;
}

const pool = globalForDb.pgPool ?? createPool();
globalForDb.pgPool = pool;

export const db = drizzle(pool, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type DbOrTx = Db | Tx;

/** Closes the connection pool. Only for scripts (seeds); never call it from the app. */
export async function closeDb() {
  await pool.end();
  globalForDb.pgPool = undefined;
}
