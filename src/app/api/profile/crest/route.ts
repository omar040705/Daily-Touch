import { ApiError, requireProfile, withApi } from '@/lib/api';
import { CREST_ERRORS } from '@/lib/profile/photo';
import { removeCrest, uploadCrest } from '@/lib/profile/service';

export const PUT = withApi(async (req) => {
  const { userId } = await requireProfile();
  const form = await req.formData().catch(() => {
    throw new ApiError(400, 'validation_error', CREST_ERRORS.missing);
  });
  return Response.json(await uploadCrest(userId, form.get('crest')));
});

export const DELETE = withApi(async () => {
  const { userId } = await requireProfile();
  await removeCrest(userId);
  return new Response(null, { status: 204 });
});
