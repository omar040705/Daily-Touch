import { Coins as CoinsIcon, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/** A coin amount with the coin icon: "◎ 1,240". */
export function Coins({
  amount,
  sign,
  className,
}: {
  amount: number;
  sign?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-mono tabular-nums', className)}>
      <CoinsIcon aria-hidden="true" className="size-[1em] text-gold" />
      {sign && amount > 0 ? '+' : ''}
      {amount.toLocaleString('en-US')}
      <span className="sr-only"> coins</span>
    </span>
  );
}

/** The lime "1.5× XP" chip used wherever a boost shows. */
export function BoostChip({ multiplier, className }: { multiplier: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-extrabold tracking-wide text-primary-foreground',
        className,
      )}
    >
      <Zap aria-hidden="true" className="size-3 fill-current" />
      {multiplier}× XP
    </span>
  );
}
