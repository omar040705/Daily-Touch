import { requireUser, withApi } from '@/lib/api';
import { logout } from '@/lib/auth/service';

export const POST = withApi(async () => {
  await requireUser();
  await logout();
  return new Response(null, { status: 204 });
});
