'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Coins } from '@/components/coins';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { MilestoneDto } from '@/lib/milestones/types';
import { cn } from '@/lib/utils';
import { reportError, send } from './api-client';

export function MilestoneItem({ milestone: m }: { milestone: MilestoneDto }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(m.title);

  async function run(method: 'PATCH' | 'DELETE', body?: unknown) {
    setPending(true);
    try {
      return await send(`/api/milestones/${m.id}`, method, body);
    } catch {
      toast.error('Could not reach the server. Try again.');
      return null;
    } finally {
      setPending(false);
    }
  }

  async function claim() {
    const res = await run('PATCH', { completed: true });
    if (!res) return;
    if (res.ok && res.body) {
      toast.success(`+${res.body.coinsAwarded} coins · balance ${res.body.coins}`);
      router.refresh();
    } else reportError(res, router);
  }

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    const title = draft.trim();
    if (!title || title === m.title) {
      setEditing(false);
      setDraft(m.title);
      return;
    }
    const res = await run('PATCH', { title });
    if (!res) return;
    if (res.ok) {
      setEditing(false);
      router.refresh();
    } else reportError(res, router);
  }

  async function remove() {
    const res = await run('DELETE');
    if (!res) return;
    if (res.ok) router.refresh();
    else reportError(res, router);
  }

  return (
    <li
      className={cn(
        'flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2',
        m.completed ? 'border-[#3a4a1c] bg-boost' : 'bg-background',
      )}
    >
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-primary disabled:cursor-not-allowed"
        checked={m.completed}
        disabled={m.completed || pending || editing}
        onChange={claim}
        aria-label={
          m.completed ? `${m.title}: claimed` : `Claim ${m.title} for ${m.rewardCoins} coins`
        }
      />

      {editing ? (
        <form onSubmit={rename} className="flex flex-1 gap-2">
          <Input
            autoFocus
            aria-label="Goal title"
            maxLength={100}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setEditing(false);
                setDraft(m.title);
              }
            }}
          />
          <Button type="submit" size="sm" disabled={pending}>
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setEditing(false);
              setDraft(m.title);
            }}
          >
            Cancel
          </Button>
        </form>
      ) : (
        <>
          <span
            className={cn(
              'flex-1 text-sm break-words',
              m.completed && 'text-muted-foreground line-through',
            )}
          >
            {m.title}
          </span>
          {m.completed ? (
            <Badge>Claimed</Badge>
          ) : (
            <>
              <Coins amount={m.rewardCoins} sign className="text-xs whitespace-nowrap text-gold" />
              <Button
                size="xs"
                variant="ghost"
                disabled={pending}
                onClick={() => {
                  setDraft(m.title);
                  setEditing(true);
                }}
              >
                Rename
              </Button>
              <Button
                size="xs"
                variant="destructive"
                disabled={pending}
                onClick={remove}
                aria-label={`Delete ${m.title}`}
              >
                Delete
              </Button>
            </>
          )}
        </>
      )}
    </li>
  );
}
