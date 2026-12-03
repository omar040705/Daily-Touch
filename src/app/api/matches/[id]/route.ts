import { ApiError, parseBody, requireProfile, uuidParam, withApi } from '@/lib/api';
import { getMatchDetail } from '@/lib/matches/queries';
import { matchPatchSchema } from '@/lib/matches/schemas';
import { deleteMatch, updateMatch } from '@/lib/matches/service';

type Ctx = RouteContext<'/api/matches/[id]'>;

/** The `:id` param; a malformed id is a 404 like any other unknown match. */
async function matchId(ctx: Ctx): Promise<string> {
  const { id } = await ctx.params;
  if (!uuidParam.safeParse(id).success) throw new ApiError(404, 'not_found', 'Match not found');
  return id;
}

export const GET = withApi(async (_req, ctx: Ctx) => {
  const { userId } = await requireProfile();
  const detail = await getMatchDetail(userId, await matchId(ctx));
  if (!detail) throw new ApiError(404, 'not_found', 'Match not found');
  return Response.json(detail);
});

export const PATCH = withApi(async (req, ctx: Ctx) => {
  const { userId } = await requireProfile();
  const id = await matchId(ctx);
  const patch = await parseBody(req, matchPatchSchema);
  return Response.json({ match: await updateMatch(userId, id, patch) });
});

export const DELETE = withApi(async (_req, ctx: Ctx) => {
  const { userId } = await requireProfile();
  await deleteMatch(userId, await matchId(ctx));
  return new Response(null, { status: 204 });
});
