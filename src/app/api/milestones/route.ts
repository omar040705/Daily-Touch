import { parseBody, parseQuery, requireProfile, withApi } from '@/lib/api';
import { listCurrentMilestones } from '@/lib/milestones/queries';
import { createMilestoneSchema, milestoneListQuerySchema } from '@/lib/milestones/schemas';
import { createMilestone } from '@/lib/milestones/service';

export const GET = withApi(async (req) => {
  const { userId } = await requireProfile();
  const { period } = parseQuery(req, milestoneListQuerySchema);
  return Response.json({ milestones: await listCurrentMilestones(userId, period) });
});

export const POST = withApi(async (req) => {
  const { userId } = await requireProfile();
  const body = await parseBody(req, createMilestoneSchema);
  return Response.json(await createMilestone(userId, body), { status: 201 });
});
