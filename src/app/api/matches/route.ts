import { parseBody, requireProfile, withApi } from '@/lib/api';
import { listMatches } from '@/lib/matches/queries';
import { matchInputSchema } from '@/lib/matches/schemas';
import { createMatch } from '@/lib/matches/service';

export const GET = withApi(async () => {
  const { userId } = await requireProfile();
  return Response.json(await listMatches(userId));
});

export const POST = withApi(async (req) => {
  const { userId } = await requireProfile();
  const input = await parseBody(req, matchInputSchema);
  return Response.json(await createMatch(userId, input), { status: 201 });
});
