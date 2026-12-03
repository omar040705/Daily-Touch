import type { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { UpdateMilestoneResult } from '@/lib/milestones/types';

type ApiErrorBody = {
  error?: { code?: string; message?: string; details?: { fieldErrors?: { title?: string[] } } };
};

/** Sends a JSON request; returns the status and parsed body (null if there isn't one). */
export async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = res.status === 204 ? null : await res.json().catch(() => null);
  return {
    status: res.status,
    ok: res.ok,
    body: json as (ApiErrorBody & UpdateMilestoneResult) | null,
  };
}

/** Shows a toast for a failed milestone request and refreshes when the data is stale. */
export function reportError(
  res: Awaited<ReturnType<typeof send>>,
  router: ReturnType<typeof useRouter>,
) {
  if (res.status === 401) {
    router.push('/login');
    return;
  }
  toast.error(res.body?.error?.message ?? 'Something went wrong. Try again.');
  // 404/409 mean the page is out of date (another tab, or the day rolled over).
  if (res.status === 404 || res.status === 409) router.refresh();
}
