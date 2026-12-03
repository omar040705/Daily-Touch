'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Coins } from '@/components/coins';
import { SectionTitle } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { MAX_STARS } from '@/lib/constants';
import type { StarKind, StarProgress } from '@/lib/stars/rules';

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span
      className="text-xl tracking-[0.1em]"
      role="img"
      aria-label={`${label}: ${value} of 5 stars`}
    >
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <span key={i} className={i < value ? 'text-primary' : 'text-muted-foreground/30'}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Skill moves and weak foot: current stars, what the next one needs, and the upgrade button. */
export function StarRatings({ progress, coins }: { progress: StarProgress[]; coins: number }) {
  const router = useRouter();
  const [pending, setPending] = useState<StarKind | null>(null);

  async function upgrade(p: StarProgress) {
    setPending(p.kind);
    try {
      const res = await fetch('/api/profile/stars', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: p.kind }),
      });
      if (res.ok) {
        toast.success(`${p.label} is now ${p.next?.stars} stars`);
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const body = await res.json().catch(() => null);
      toast.error(body?.error?.message ?? 'Something went wrong. Try again.');
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <SectionTitle>Star ratings</SectionTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          Train the attributes below to unlock the next star, then spend coins to claim it.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {progress.map((p) => {
          const affordable = p.next !== null && coins >= p.next.cost;
          return (
            <div key={p.kind} className="space-y-4 rounded-2xl border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl leading-none font-extrabold uppercase">
                  {p.label}
                </h3>
                <Stars value={p.stars} label={p.label} />
              </div>

              {p.next ? (
                <>
                  <div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Average for {p.next.stars}★: {p.next.minAverage}
                      </span>
                      <span className="font-mono font-semibold tabular-nums">{p.average}</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${p.label} progress to ${p.next.stars} stars`}
                      aria-valuemin={0}
                      aria-valuemax={p.next.minAverage}
                      aria-valuenow={Math.min(p.average, p.next.minAverage)}
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary"
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.min(100, (p.average / p.next.minAverage) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {p.attributes.map((a) => (
                      <li key={a.slug}>
                        {a.name} <span className="font-mono text-foreground">{a.rating}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    type="button"
                    className="w-full"
                    disabled={!p.unlocked || !affordable || pending !== null}
                    onClick={() => void upgrade(p)}
                  >
                    {pending === p.kind ? (
                      'Upgrading…'
                    ) : (
                      <>
                        {p.unlocked ? `Claim ${p.next.stars}★` : `Locked`} ·{' '}
                        <Coins amount={p.next.cost} />
                      </>
                    )}
                  </Button>
                  {p.unlocked && !affordable && (
                    <p className="text-xs text-muted-foreground">
                      You need {p.next.cost - coins} more coins.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Maxed out. Five stars.</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
