'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Coins } from '@/components/coins';
import { PlayerCard } from '@/components/player-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { itemState } from '@/lib/cosmetics/rules';
import type { CardPreview, StoreCosmeticDto } from '@/lib/cosmetics/types';
import { cn } from '@/lib/utils';

type ErrorBody = { error?: { code?: string; message?: string } } | null;

export function LockerRoom({
  preview,
  coins,
  equippedCosmeticId,
  cosmetics,
}: {
  preview: CardPreview;
  coins: number;
  equippedCosmeticId: string | null;
  cosmetics: StoreCosmeticDto[];
}) {
  const router = useRouter();
  // The frame shown on the big card. null = the default card. Starts on whatever is equipped.
  const [previewId, setPreviewId] = useState<string | null>(equippedCosmeticId);
  const [confirming, setConfirming] = useState<StoreCosmeticDto | null>(null);
  const [pending, setPending] = useState(false);

  const previewed = cosmetics.find((c) => c.id === previewId) ?? null;
  const equipped = cosmetics.find((c) => c.id === equippedCosmeticId) ?? null;

  /** Sends a request; on failure shows the error and returns null. */
  async function call(url: string, method: string, body: unknown) {
    setPending(true);
    try {
      const res = await fetch(url, {
        method,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) return true;
      if (res.status === 401) {
        router.push('/login');
        return null;
      }
      const err = (await res.json().catch(() => null)) as ErrorBody;
      toast.error(err?.error?.message ?? 'Something went wrong. Try again.');
      // The page is out of date (another tab bought or equipped something): reload its data.
      if (res.status === 403 || res.status === 404 || res.status === 409) router.refresh();
      return null;
    } catch {
      toast.error('Could not reach the server. Try again.');
      return null;
    } finally {
      setPending(false);
    }
  }

  async function buy(item: StoreCosmeticDto) {
    if (await call('/api/cosmetics/purchase', 'POST', { cosmeticId: item.id })) {
      toast.success(`${item.name} is yours. Equip it to put it on your card.`);
      setPreviewId(item.id);
      router.refresh();
    }
    setConfirming(null);
  }

  async function equip(cosmeticId: string | null, label: string) {
    if (await call('/api/profile/equip', 'PATCH', { cosmeticId })) {
      toast.success(cosmeticId ? `${label} equipped` : 'Back to the default card');
      setPreviewId(cosmeticId);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      {/* Preview */}
      <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:w-[340px]">
        <div className="flex justify-center rounded-2xl border bg-[radial-gradient(90%_70%_at_50%_30%,#1e2530_0%,#11151a_70%)] px-8 py-8">
          <PlayerCard {...preview} frameUrl={previewed?.assetUrl ?? null} size="lg" />
        </div>
        <div className="flex items-baseline justify-between gap-3" aria-live="polite">
          <span className="font-display text-3xl leading-none font-extrabold uppercase">
            {previewed?.name ?? 'Default'}
          </span>
          <span className="text-sm text-muted-foreground">
            {previewId === equippedCosmeticId
              ? 'On your card'
              : `Equipped: ${equipped?.name ?? 'Default'}`}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          Balance <Coins amount={coins} className="ml-1 text-foreground" />
        </p>
        {cosmetics.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No frames in the store yet. Check back soon.
          </p>
        ) : (
          !cosmetics.some((c) => c.owned) && (
            <p className="text-sm text-muted-foreground">
              You don&apos;t own any frames yet. Earn coins from drills and goals, then buy one
              here.
            </p>
          )
        )}
      </div>

      {/* Store */}
      <ul className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        <StoreTile
          name="Default"
          subtitle="Free"
          selected={previewId === null}
          onPreview={() => setPreviewId(null)}
          thumbnail={<PlayerCard {...preview} frameUrl={null} size="sm" />}
        >
          {equippedCosmeticId === null ? (
            <Button size="sm" variant="secondary" disabled className="w-full">
              Equipped
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              disabled={pending}
              onClick={() => equip(null, 'Default')}
            >
              Equip
            </Button>
          )}
        </StoreTile>

        {cosmetics.map((item) => {
          const state = itemState({
            owned: item.owned,
            equipped: item.id === equippedCosmeticId,
            priceCoins: item.priceCoins,
            coins,
          });
          return (
            <StoreTile
              key={item.id}
              name={item.name}
              subtitle={item.owned ? 'Owned' : <Coins amount={item.priceCoins} />}
              selected={previewId === item.id}
              onPreview={() => setPreviewId(item.id)}
              thumbnail={<PlayerCard {...preview} frameUrl={item.assetUrl} size="sm" />}
            >
              {state.kind === 'equipped' && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  disabled={pending}
                  onClick={() => equip(null, item.name)}
                  title="Click to unequip"
                >
                  Equipped
                </Button>
              )}
              {state.kind === 'equip' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={pending}
                  onClick={() => equip(item.id, item.name)}
                >
                  Equip
                </Button>
              )}
              {state.kind === 'buy' && (
                <Button
                  size="sm"
                  className="w-full"
                  disabled={pending || !state.affordable}
                  onClick={() => setConfirming(item)}
                >
                  {state.affordable ? 'Buy' : `Need ${state.shortBy} more coins`}
                </Button>
              )}
            </StoreTile>
          );
        })}
      </ul>

      <Dialog open={confirming !== null} onOpenChange={(open) => !open && setConfirming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buy {confirming?.name}?</DialogTitle>
            <DialogDescription>
              It costs <Coins amount={confirming?.priceCoins ?? 0} />. You&apos;ll have{' '}
              <Coins amount={coins - (confirming?.priceCoins ?? 0)} /> left. Purchases can&apos;t be
              refunded.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />} disabled={pending}>
              Cancel
            </DialogClose>
            <Button onClick={() => confirming && buy(confirming)} disabled={pending}>
              {pending ? 'Buying…' : `Buy for ${confirming?.priceCoins ?? ''} coins`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StoreTile({
  name,
  subtitle,
  selected,
  onPreview,
  thumbnail,
  children,
}: {
  name: string;
  subtitle: React.ReactNode;
  selected: boolean;
  onPreview: () => void;
  thumbnail: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-card p-3 transition-colors',
        selected && 'border-primary bg-[#151b12]',
      )}
    >
      <button
        type="button"
        onClick={onPreview}
        aria-pressed={selected}
        aria-label={`Preview ${name}`}
        className="mx-auto flex justify-center rounded-xl pt-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {thumbnail}
      </button>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-xl leading-none font-extrabold uppercase">{name}</span>
        {subtitle === 'Owned' ? (
          <Badge variant="secondary">Owned</Badge>
        ) : (
          <span className="text-sm text-muted-foreground">{subtitle}</span>
        )}
      </div>
      {children}
    </li>
  );
}
