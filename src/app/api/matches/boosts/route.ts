import { db } from '@/db';
import { requireProfile, withApi } from '@/lib/api';
import { getActiveBoosts } from '@/lib/boosts';

export const GET = withApi(async () => {
  const { userId } = await requireProfile();
  return Response.json({ boosts: await getActiveBoosts(db, userId) });
});
