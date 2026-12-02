import { parseBody, requireUser, withApi } from '@/lib/api';
import { onboardingSchema } from '@/lib/onboarding/schemas';
import { onboard } from '@/lib/onboarding/service';

// Auth only (not requireProfile): the profile is what this route creates.
export const POST = withApi(async (req) => {
  const { userId } = await requireUser();
  const body = await parseBody(req, onboardingSchema);
  return Response.json(await onboard(userId, body), { status: 201 });
});
