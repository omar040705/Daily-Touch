import { parseQuery, requireProfile, withApi } from '@/lib/api';
import { getDrillHistory } from '@/lib/drills/queries';
import { drillHistoryQuerySchema } from '@/lib/drills/schemas';

// The static `history` segment takes priority over `[id]`.
export const GET = withApi(async (req) => {
  const { userId } = await requireProfile();
  const query = parseQuery(req, drillHistoryQuerySchema);
  return Response.json(await getDrillHistory(userId, query));
});
