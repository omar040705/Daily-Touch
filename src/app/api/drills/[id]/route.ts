import { ApiError, requireProfile, uuidParam, withApi } from '@/lib/api';
import { getDrillDetail } from '@/lib/drills/queries';

export const GET = withApi(async (_req, ctx: RouteContext<'/api/drills/[id]'>) => {
  const { userId } = await requireProfile();
  const { id } = await ctx.params;
  const detail = uuidParam.safeParse(id).success ? await getDrillDetail(userId, id) : null;
  if (!detail) throw new ApiError(404, 'not_found', 'Drill not found');
  return Response.json(detail);
});
