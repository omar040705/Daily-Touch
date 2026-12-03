'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Coins } from '@/components/coins';
import { Button } from '@/components/ui/button';
import { isAtDailyLimit } from '@/lib/drills/rules';
import type { CompleteDrillResult } from '@/lib/drills/types';

/** "+20 XP Penalties, 61 → 62, +10 coins" (or the XP progress when the rating didn't move). */
function summary(r: CompleteDrillResult, attributeName: string) {
  const { oldRating, newRating, xp, xpToNext } = r.attribute;
  const rating =
    newRating > oldRating
      ? `${oldRating} → ${newRating}`
      : newRating >= 99
        ? `${newRating} (max)`
        : `${newRating}, ${xp}/${xpToNext} XP to next`;
  return `+${r.xpAwarded} XP ${attributeName}, ${rating}, +${r.coinsAwarded} coins`;
}

export function CompletePanel({
  drillId,
  attributeName,
  completionsToday,
  dailyLimit,
}: {
  drillId: string;
  attributeName: string;
  completionsToday: number;
  dailyLimit: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<CompleteDrillResult | null>(null);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);
  const atLimit = isAtDailyLimit(completionsToday, dailyLimit) || limitMessage !== null;

  async function complete() {
    setPending(true);
    try {
      const res = await fetch(`/api/drills/${drillId}/complete`, { method: 'POST' });
      const body = await res.json().catch(() => null);
      if (res.status === 201) {
        const r = body as CompleteDrillResult;
        setResult(r);
        toast.success(summary(r, attributeName));
      } else if (res.status === 429) {
        const message = body?.error?.message ?? "You've hit today's limit for this drill.";
        setLimitMessage(message);
        toast.error(message);
      } else if (res.status === 401) {
        router.push('/login');
        return;
      } else {
        toast.error(body?.error?.message ?? 'Something went wrong. Try again.');
      }
      router.refresh(); // new count, coin balance in the header
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Completed today{' '}
          <span className="ml-1 font-display text-2xl font-black text-foreground">
            {completionsToday}/{dailyLimit}
          </span>
        </p>
        <Button
          size="lg"
          onClick={complete}
          disabled={pending || atLimit}
          className="h-12 px-6 text-base font-bold"
        >
          {pending ? 'Saving…' : atLimit ? 'Daily limit reached' : 'Complete'}
        </Button>
      </div>

      {atLimit && (
        <p role="status" className="text-sm text-muted-foreground">
          {limitMessage ??
            `You've completed this drill ${dailyLimit} times today. It resets at midnight Eastern.`}
        </p>
      )}

      {result && (
        <div role="status" className="rounded-xl border border-[#3a4a1c] bg-boost p-4 text-sm">
          <p className="font-medium">{summary(result, attributeName)}</p>
          <p className="mt-1 text-muted-foreground">
            {result.boostApplied && 'Boost applied. '}
            {result.category.name} {result.category.rating} · Overall {result.overall} ·{' '}
            <Coins amount={result.coins} />
          </p>
        </div>
      )}
    </section>
  );
}
