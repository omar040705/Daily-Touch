import { parseBody, withApi } from '@/lib/api';
import { loginSchema } from '@/lib/auth/schemas';
import { login } from '@/lib/auth/service';

export const POST = withApi(async (req) => {
  const body = await parseBody(req, loginSchema);
  return Response.json(await login(body));
});
