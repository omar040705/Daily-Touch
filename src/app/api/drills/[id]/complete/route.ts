import { ApiError, requireProfile, uuidParam, withApi } from '@/lib/api';
import { completeDrill } from '@/lib/drills/service';

export const POST = withApi(async (_req, ctx: RouteContext<'/api/drills/[id]/complete'>) => {
  const { userId } = await requireProfile();
  const { id } = await ctx.params;
  if (!uuidParam.safeParse(id).success) throw new ApiError(404, 'not_found', 'Drill not found');
  return Response.json(await completeDrill(userId, id), { status: 201 });
});
