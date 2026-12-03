import { cn } from '@/lib/utils';

/** Rating bands, colour-coded like a stats site. Dark text passes contrast on every band. */
export const RATING_BANDS = [
  { min: 85, label: '85+', className: 'bg-[#2ed47a]' },
  { min: 75, label: '75–84', className: 'bg-[#9be13e]' },
  { min: 65, label: '65–74', className: 'bg-[#e9d33a]' },
  { min: 50, label: '50–64', className: 'bg-[#f5a13a]' },
  { min: 1, label: '1–49', className: 'bg-[#f25f4c]' },
] as const;

export function ratingBg(rating: number): string {
  return (RATING_BANDS.find((b) => rating >= b.min) ?? RATING_BANDS[RATING_BANDS.length - 1])
    .className;
}

const SIZES = {
  sm: 'min-w-8 px-1.5 py-0.5 text-base rounded-md',
  md: 'min-w-10 px-2 py-0.5 text-xl rounded-md',
  lg: 'min-w-14 px-2 py-1 text-3xl rounded-lg',
} as const;

/** A rating number on its band colour. */
export function RatingBadge({
  value,
  size = 'md',
  className,
}: {
  value: number;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-block text-center font-display leading-none font-black text-[#0b0d10] tabular-nums',
        SIZES[size],
        ratingBg(value),
        className,
      )}
    >
      {value}
    </span>
  );
}

export function RatingLegend({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground', className)}>
      {RATING_BANDS.map((b) => (
        <li key={b.label} className="flex items-center gap-1.5">
          <span className={cn('size-3 rounded-[3px]', b.className)} aria-hidden="true" />
          {b.label}
        </li>
      ))}
    </ul>
  );
}
