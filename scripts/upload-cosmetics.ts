// npm run cosmetics:upload. Uploads every frame in COSMETICS from assets/cosmetics/ to the public
// `cosmetics` bucket (upsert, so it can be run again safely). Needs NEXT_PUBLIC_SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY in .env.local.
import '../src/db/load-env';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { COSMETICS } from '../src/db/seed/cosmetics';

const BUCKET = 'cosmetics'; // COSMETICS_BUCKET in src/lib/storage.ts (server-only, can't import here)
const ASSETS_DIR = path.join(process.cwd(), 'assets', 'cosmetics');

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set (see .env.example)`);
  return value;
}

async function main() {
  // Not lib/supabase/admin: that module is 'server-only' and can't load outside Next.js.
  const supabase = createClient(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  // Read every file first, so a missing SVG fails before anything is uploaded.
  const files = await Promise.all(
    COSMETICS.map(async (c) => {
      if (!/^frames\/[a-z0-9-]+\.svg$/.test(c.assetPath)) {
        throw new Error(
          `${c.name}: assetPath must look like frames/<slug>.svg, got ${c.assetPath}`,
        );
      }
      const local = path.join(ASSETS_DIR, path.basename(c.assetPath));
      return { cosmetic: c, body: await readFile(local) };
    }),
  );

  for (const { cosmetic, body } of files) {
    const { error } = await supabase.storage.from(BUCKET).upload(cosmetic.assetPath, body, {
      upsert: true,
      contentType: 'image/svg+xml',
      cacheControl: '3600',
    });
    if (error) throw new Error(`${cosmetic.assetPath}: ${error.message}`);
    console.log(`cosmetics: uploaded ${cosmetic.assetPath}`);
  }
}

main()
  .then(() => console.log(`cosmetics: done (${COSMETICS.length} files)`))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
