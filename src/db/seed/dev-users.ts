// npm run db:seed:dev. Creates the onboarded test users dev1 and dev2 (docs/parallel-work.md).
// Local only: refuses to run unless ALLOW_DEV_SEED=true. Idempotent. Doesn't use lib/ratings.
import '../load-env';
import { createClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { closeDb, db } from '@/db';
import { profiles, userAttributes, userCategoryRatings } from '@/db/schema';
import { ATTRIBUTES, CATEGORIES, type Position } from '@/lib/constants';

const DEV_USERS: {
  email: string;
  username: string;
  position: Position;
  coins: number;
  rating: number;
}[] = [
  { email: 'dev1@dailytouch.test', username: 'dev1', position: 'striker', coins: 1000, rating: 60 },
  { email: 'dev2@dailytouch.test', username: 'dev2', position: 'goalkeeper', coins: 0, rating: 50 },
];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set (see .env.example)`);
  return value;
}

async function main() {
  if (process.env.ALLOW_DEV_SEED !== 'true') {
    throw new Error('Refusing to run: set ALLOW_DEV_SEED=true (local databases only).');
  }
  const password = requireEnv('DEV_SEED_PASSWORD');
  // Not lib/supabase/admin: that module is 'server-only' and can't load outside Next.js.
  const supabase = createClient(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (listError) throw listError;

  for (const u of DEV_USERS) {
    let userId = list.users.find((x) => x.email === u.email)?.id;
    if (userId) {
      console.log(`dev seed: ${u.email} already exists`);
    } else {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password,
        email_confirm: true,
      });
      if (error) throw error;
      userId = data.user.id;
      console.log(`dev seed: created ${u.email}`);
    }

    const id = userId;
    await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.id, id));
      if (existing) {
        console.log(`dev seed: profile ${u.username} already exists`);
        return;
      }
      await tx.insert(profiles).values({
        id,
        username: u.username,
        position: u.position,
        coins: u.coins,
        overall: u.rating,
      });
      await tx
        .insert(userAttributes)
        .values(
          ATTRIBUTES.map((a) => ({ userId: id, attributeId: a.id, rating: u.rating, xp: 0 })),
        );
      await tx
        .insert(userCategoryRatings)
        .values(CATEGORIES.map((c) => ({ userId: id, categoryId: c.id, rating: u.rating })));
      console.log(`dev seed: created profile ${u.username}`);
    });
  }
}

main()
  .then(() => console.log('dev seed: done'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
