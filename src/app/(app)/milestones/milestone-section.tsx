'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Coins } from '@/components/coins';
import { Input } from '@/components/ui/input';
import type { Period } from '@/lib/milestones/rules';
import type { MilestoneDto } from '@/lib/milestones/types';
import { send } from './api-client';
import { MilestoneItem } from './milestone-item';

export function MilestoneSection({
  period,
  heading,
  subheading,
  milestones,
  limit,
  reward,
}: {
  period: Period;
  heading: string;
  subheading: string;
  milestones: MilestoneDto[];
  limit: number;
  reward: number;
}) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const used = milestones.length;
  const full = used >= limit;
  const resets = period === 'daily' ? 'at midnight Eastern' : 'on Monday';

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Enter a goal');
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await send('/api/milestones', 'POST', { title: trimmed, period });
      if (res.status === 201) {
        setTitle('');
        router.refresh();
      } else if (res.status === 401) {
        router.push('/login');
      } else {
        const fieldError = res.body?.error?.details?.fieldErrors?.title?.[0];
        setError(fieldError ?? res.body?.error?.message ?? 'Something went wrong. Try again.');
        if (res.body?.error?.code === 'milestone_limit') router.refresh();
      }
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b bg-panel px-5 py-4">
        <div>
          <h2 className="font-display text-3xl leading-none font-extrabold uppercase">{heading}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {subheading} · <Coins amount={reward} sign className="text-gold" /> each
          </p>
        </div>
        <span className="font-display text-3xl leading-none font-black">
          {used}
          <span className="text-muted-foreground">/{limit}</span>
        </span>
      </header>
      <div className="space-y-4 p-5">
        {milestones.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
            No goals yet. Add one below.
          </p>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m) => (
              <MilestoneItem key={m.id} milestone={m} />
            ))}
          </ul>
        )}

        {full ? (
          <p role="status" className="text-sm text-muted-foreground">
            You&apos;ve used all {limit} {period} goals. Claimed goals still count, so new ones open{' '}
            {resets}.
          </p>
        ) : (
          <form onSubmit={create} noValidate className="space-y-2">
            <div className="flex gap-2">
              <Input
                aria-label={`New ${period} goal`}
                placeholder={period === 'daily' ? 'e.g. 3 drills today' : 'e.g. Play a full match'}
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-invalid={error ? true : undefined}
              />
              <Button type="submit" disabled={pending}>
                {pending ? 'Adding…' : 'Add'}
              </Button>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
