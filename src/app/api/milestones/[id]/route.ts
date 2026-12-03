import { ApiError, parseBody, requireProfile, uuidParam, withApi } from '@/lib/api';
import { updateMilestoneSchema } from '@/lib/milestones/schemas';
import { deleteMilestone, updateMilestone } from '@/lib/milestones/service';

type Ctx = RouteContext<'/api/milestones/[id]'>;

async function milestoneId(ctx: Ctx): Promise<string> {
  const { id } = await ctx.params;
  if (!uuidParam.safeParse(id).success) throw new ApiError(404, 'not_found', 'Milestone not found');
  return id;
}

export const PATCH = withApi(async (req, ctx: Ctx) => {
  const { userId } = await requireProfile();
  const id = await milestoneId(ctx);
  const body = await parseBody(req, updateMilestoneSchema);
  return Response.json(await updateMilestone(userId, id, body));
});

export const DELETE = withApi(async (_req, ctx: Ctx) => {
  const { userId } = await requireProfile();
  const id = await milestoneId(ctx);
  await deleteMilestone(userId, id);
  return new Response(null, { status: 204 });
});
