import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Reuse one client across hot reloads in dev, so we don't open a new pool on every edit.
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

const client =
  globalForDb.pgClient ??
  // prepare: false is required for the Supabase transaction pooler (port 6543).
  postgres(process.env.DATABASE_URL!, { prepare: false });

if (process.env.NODE_ENV !== 'production') globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type DbOrTx = Db | Tx;

/** Closes the connection pool. Only for scripts (seeds); never call it from the app. */
export async function closeDb() {
  await client.end();
  globalForDb.pgClient = undefined;
}
