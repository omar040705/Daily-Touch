import { parseQuery, requireProfile, withApi } from '@/lib/api';
import { listDrills } from '@/lib/drills/queries';
import { drillListQuerySchema } from '@/lib/drills/schemas';

export const GET = withApi(async (req) => {
  const { userId } = await requireProfile();
  const filters = parseQuery(req, drillListQuerySchema);
  return Response.json({ drills: await listDrills(userId, filters) });
});
