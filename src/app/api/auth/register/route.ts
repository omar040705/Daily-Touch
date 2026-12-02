import { parseBody, withApi } from '@/lib/api';
import { registerSchema } from '@/lib/auth/schemas';
import { register } from '@/lib/auth/service';

export const POST = withApi(async (req) => {
  const body = await parseBody(req, registerSchema);
  return Response.json(await register(body), { status: 201 });
});
