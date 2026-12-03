'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { APP_TIME_ZONE } from '@/lib/constants';
import type { DrillHistoryPage } from '@/lib/drills/types';

// Fixed locale and time zone, so the server and browser render the same text.
const when = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_TIME_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function HistoryList({
  initial,
  pageSize,
}: {
  initial: DrillHistoryPage;
  pageSize: number;
}) {
  const [items, setItems] = useState(initial.completions);
  const [nextBefore, setNextBefore] = useState(initial.nextBefore);
  const [pending, setPending] = useState(false);

  async function loadMore() {
    if (!nextBefore) return;
    setPending(true);
    try {
      const qs = new URLSearchParams({ limit: String(pageSize), before: nextBefore });
      const res = await fetch(`/api/drills/history?${qs}`);
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(body?.error?.message ?? 'Could not load more. Try again.');
        return;
      }
      const page = body as DrillHistoryPage;
      setItems((prev) => [...prev, ...page.completions]);
      setNextBefore(page.nextBefore);
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        No drills completed yet.{' '}
        <Link href="/training" className="text-primary hover:underline">
          Find one to start with
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {items.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div>
              <Link href={`/training/${c.drill.id}`} className="font-semibold hover:text-primary">
                {c.drill.name}
              </Link>
              <p className="text-sm text-muted-foreground">{c.attribute.name}</p>
            </div>
            <time dateTime={c.completedAt} className="text-sm text-muted-foreground">
              {when.format(new Date(c.completedAt))}
            </time>
          </li>
        ))}
      </ul>
      {nextBefore && (
        <Button variant="outline" className="w-full" onClick={loadMore} disabled={pending}>
          {pending ? 'Loading…' : 'Load more'}
        </Button>
      )}
    </div>
  );
}
