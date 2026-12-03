// <PlayerCard>. The props type and export are a contract (docs/tickets/T0-scaffolding.md#6).
// No hooks or browser APIs, so it renders from server and client components alike.
import type { JSX } from 'react';
import { cn } from 'cn';
import { CATEGORIES, POSITIONS, type CategorySlug, type Position } from '@/lib/constants';
import { POSITION_SHORT, cardTier, type CardTier } from './tier';

export type PlayerCardProps = {
  username: string;
  position: Position;
  overall: number;
  photoUrl: string | null;
  categories: { slug: CategorySlug; name: string; rating: number }[];
  frameUrl: string | null; // equipped cosmetic asset URL; null = default card
  size?: 'sm' | 'md' | 'lg';
};

// Every length inside the card is in em, so one font size scales the whole card.
const SIZE_CLASS = {
  sm: 'text-[9px]',
  md: 'text-[12px]',
  lg: 'text-[16px]',
} as const;

const TIER_CLASS: Record<CardTier, string> = {
  bronze:
    'bg-[linear-gradient(160deg,#e3a872_0%,#b8743f_45%,#7b4521_100%)] text-[#2b1709] ring-[#5c3216]',
  silver:
    'bg-[linear-gradient(160deg,#f4f6f8_0%,#bfc6ce_45%,#7f8892_100%)] text-[#1f252b] ring-[#5b636c]',
  gold: 'bg-[linear-gradient(160deg,#fff1a6_0%,#e2bf4a_45%,#9c7a14_100%)] text-[#2a2105] ring-[#7a5d0b]',
};

function categoryLabel(slug: CategorySlug, name: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? name.slice(0, 3).toUpperCase();
}

function Silhouette() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-full opacity-35">
      <circle cx="32" cy="22" r="12" fill="currentColor" />
      <path d="M8 64c0-14 10.7-24 24-24s24 10 24 24z" fill="currentColor" />
    </svg>
  );
}

export function PlayerCard(props: PlayerCardProps): JSX.Element {
  const { username, position, overall, photoUrl, categories, frameUrl, size = 'md' } = props;
  const tier = cardTier(overall);
  const positionLabel = POSITIONS.find((p) => p.value === position)?.label ?? position;

  return (
    <figure
      aria-label={`${username}: ${overall} overall, ${positionLabel}`}
      data-size={size}
      data-tier={frameUrl ? undefined : tier}
      className={cn(
        'relative isolate m-0 flex h-[23em] w-[16em] shrink-0 flex-col overflow-hidden rounded-[1.25em] font-sans select-none',
        SIZE_CLASS[size],
        frameUrl
          ? 'bg-neutral-900 text-white [text-shadow:0_0.06em_0.2em_rgb(0_0_0/0.7)]'
          : cn('shadow-lg ring-[0.12em] ring-inset', TIER_CLASS[tier]),
      )}
    >
      {frameUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- remote SVG from Supabase Storage
        <img
          src={frameUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 size-full object-fill"
        />
      )}

      {/* Top: overall + position on the left, photo on the right */}
      <div className="flex gap-[0.5em] px-[1.25em] pt-[1.25em]">
        <div className="flex w-[3.5em] flex-col items-center pt-[0.4em]">
          <span className="text-[3em] leading-none font-black tabular-nums">{overall}</span>
          <span className="mt-[0.15em] text-[1.15em] font-bold tracking-wide" title={positionLabel}>
            {POSITION_SHORT[position]}
          </span>
        </div>
        <div className="flex h-[9em] flex-1 items-end justify-center overflow-hidden rounded-[0.75em] bg-black/10">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed URL from Supabase Storage
            <img src={photoUrl} alt={`${username}'s photo`} className="size-full object-cover" />
          ) : (
            <div className="h-[8em] w-[8em]">
              <Silhouette />
            </div>
          )}
        </div>
      </div>

      {/* Username */}
      <div className="mx-[1.25em] mt-[0.75em] border-b-[0.08em] border-current/30 pb-[0.35em] text-center">
        <span className="block truncate text-[1.35em] font-extrabold tracking-wide uppercase">
          {username}
        </span>
      </div>

      {/* Six categories in a 2 x 3 grid, filled column by column */}
      <dl className="mx-[1.5em] mt-[0.6em] grid flex-1 grid-flow-col grid-cols-2 grid-rows-3 content-start gap-x-[1.5em] gap-y-[0.3em]">
        {categories.map((c) => (
          <div key={c.slug} className="flex items-baseline gap-[0.4em]" title={c.name}>
            <dt className="text-[1.05em] font-semibold tracking-wide">
              {categoryLabel(c.slug, c.name)}
            </dt>
            <dd className="order-first m-0 w-[1.6em] text-right text-[1.35em] font-black tabular-nums">
              {c.rating}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
