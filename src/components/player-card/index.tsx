// <PlayerCard>. The props type and export are a contract (docs/tickets/T0-scaffolding.md#6).
// No hooks or browser APIs, so it renders from server and client components alike.
//
// The card is drawn once on a fixed 260 × 400 grid and scaled for each size. Without a frame its
// design follows the overall (bronze, silver, gold). With a frame, the design is picked by the
// frame's file name (see ./variants.ts); a frame with no design yet shows its SVG as the art.
import type { CSSProperties, JSX } from 'react';
import { cn } from 'cn';
import { POSITIONS, type Position } from '@/lib/constants';
import type { CardStat } from '@/lib/profile/card-stats';
import { CardArt } from './art';
import { POSITION_SHORT, cardTier } from './tier';
import {
  FRAME_VARIANTS,
  TIER_VARIANTS,
  UNKNOWN_FRAME_VARIANT,
  frameSlug,
  type CardVariant,
} from './variants';

export type PlayerCardProps = {
  username: string;
  position: Position;
  overall: number;
  photoUrl: string | null;
  /** The uploaded team crest; null shows the default emblem. */
  crestUrl: string | null;
  skillMoves: number; // 1–5 stars
  weakFoot: number; // 1–5 stars
  /** Six stats, left column then right (see toCardStats). */
  stats: CardStat[];
  frameUrl: string | null; // equipped cosmetic asset URL; null = default card
  size?: 'sm' | 'md' | 'lg';
};

const W = 260;
const H = 400;
const SCALE = { sm: 0.5625, md: 0.75, lg: 1 } as const;

// The card outline: notched shoulders, a peak in the middle of the top and a pointed bottom.
const OUTLINE =
  'M0 34 C14 34 26 26 32 14 L108 14 C118 14 124 0 130 0 C136 0 142 14 152 14 L228 14 C234 26 246 34 260 34 L260 338 C260 360 190 372 130 400 C70 372 0 360 0 338 Z';

function resolveVariant(
  overall: number,
  frameUrl: string | null,
): {
  key: string;
  variant: CardVariant;
  known: boolean;
} {
  if (!frameUrl) {
    const tier = cardTier(overall);
    return { key: tier, variant: TIER_VARIANTS[tier], known: true };
  }
  const slug = frameSlug(frameUrl);
  const variant = FRAME_VARIANTS[slug];
  return variant
    ? { key: slug, variant, known: true }
    : { key: 'unknown', variant: UNKNOWN_FRAME_VARIANT, known: false };
}

/** Long names shrink so they stay on one line. */
function nameSize(base: number, name: string): number {
  if (name.length > 14) return base * 0.68;
  if (name.length > 10) return base * 0.82;
  return base;
}

function Silhouette({ fill }: { fill: string }) {
  return (
    <svg aria-hidden="true" width="146" height="170" viewBox="0 0 150 176">
      <circle cx="80" cy="58" r="34" fill={fill} />
      <path d="M14 176 C16 122 44 102 80 102 C116 102 144 122 146 176 Z" fill={fill} />
    </svg>
  );
}

function Crest({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="28"
      viewBox="0 0 26 30"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M13 1.5 24 5v9.5c0 7-5 11.8-11 14-6-2.2-11-7-11-14V5z" />
      <path d="M8 10h5.5a4.5 4.5 0 0 1 0 9H8zM8 10v9" />
    </svg>
  );
}

export function PlayerCard(props: PlayerCardProps): JSX.Element {
  const { username, position, overall, photoUrl, crestUrl, skillMoves, weakFoot, stats } = props;
  const { frameUrl, size = 'md' } = props;
  const { key, variant: v, known } = resolveVariant(overall, frameUrl);
  const scale = SCALE[size];
  const positionLabel = POSITIONS.find((p) => p.value === position)?.label ?? position;
  const edgeId = `dt-card-edge-${key}`;

  const numStyle: CSSProperties = {
    fontFamily: v.numFont,
    fontWeight: v.numWeight,
    fontStyle: v.numStyle,
  };

  const column = (items: CardStat[], left: boolean) =>
    items.map((c) => (
      <div
        key={c.key}
        className={cn(
          'flex items-baseline justify-center gap-[6px] leading-none',
          left ? 'border-r pr-[12px]' : 'pl-[12px]',
        )}
        style={left ? { borderColor: v.line } : undefined}
        title={c.name}
      >
        <dt
          className="order-last w-[30px] text-left text-[15px] leading-none font-semibold tracking-[0.04em]"
          style={{ color: v.sub }}
        >
          {c.label}
        </dt>
        <dd
          className="m-0 w-[28px] text-right text-[21px] leading-none tabular-nums"
          style={numStyle}
        >
          {c.rating}
        </dd>
      </div>
    ));

  return (
    <figure
      aria-label={`${username}: ${overall} overall, ${positionLabel}, ${skillMoves}-star skill moves, ${weakFoot}-star weak foot`}
      data-size={size}
      data-variant={key}
      className="relative m-0 shrink-0 select-none"
      style={{ width: W * scale, height: H * scale }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left drop-shadow-[0_18px_26px_rgba(0,0,0,0.6)]"
        style={{
          width: W,
          height: H,
          transform: `scale(${scale})`,
          fontFamily: 'var(--font-card-face), sans-serif',
        }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `path('${OUTLINE}')`, background: v.bg, color: v.ink }}
        >
          <CardArt v={v} />
          {!known && frameUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- remote SVG from Supabase Storage
            <img
              src={frameUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full object-fill"
            />
          )}

          {/* Photo (or silhouette) on the right */}
          <div className="absolute top-[50px] right-[14px] h-[170px] w-[146px]">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- signed URL from Supabase Storage
              <img
                src={photoUrl}
                alt={`${username}'s photo`}
                className="size-full object-cover [mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
              />
            ) : (
              <Silhouette fill={v.photo} />
            )}
          </div>

          {/* Emblem in the top peak */}
          <div
            aria-hidden="true"
            className="absolute top-[16px] left-1/2 flex size-[18px] -translate-x-1/2 items-center justify-center rounded-full border-[1.5px] text-[8px] font-extrabold"
            style={{ borderColor: v.edgeA, color: v.edgeA }}
          >
            D
          </div>

          {/* Overall, position and badges */}
          <div className="absolute top-[54px] left-[24px] flex w-[66px] flex-col items-center gap-[2px]">
            <span
              className="leading-[0.9] tabular-nums"
              style={{ ...numStyle, fontSize: v.numSize, color: v.accent }}
            >
              {overall}
            </span>
            <span className="text-[19px] font-bold tracking-[0.04em]" title={positionLabel}>
              {POSITION_SHORT[position]}
            </span>
            <span className="my-[4px] h-px w-[30px]" style={{ background: v.line }} />
            {crestUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- signed URL from Supabase Storage
              <img
                src={crestUrl}
                alt="Team crest"
                className="size-[28px] object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
              />
            ) : (
              <Crest color={v.ink} />
            )}
            <span
              className="mt-[5px] text-[10.5px] leading-none font-bold tracking-[0.06em] whitespace-nowrap"
              title={`Skill moves: ${skillMoves} stars`}
            >
              {skillMoves}
              <span style={{ color: v.accent }}>★</span> SM
            </span>
            <span
              className="mt-[2px] text-[10.5px] leading-none font-bold tracking-[0.06em] whitespace-nowrap"
              title={`Weak foot: ${weakFoot} stars`}
            >
              {weakFoot}
              <span style={{ color: v.accent }}>★</span> WF
            </span>
          </div>

          {/* Name */}
          <div className="absolute top-[224px] right-0 left-0 flex flex-col items-center gap-[7px]">
            <span
              className="block max-w-[210px] truncate pl-[0.05em] text-center leading-[1.05] font-extrabold tracking-[0.05em] uppercase"
              style={{ fontFamily: v.nameFont, fontSize: nameSize(v.nameSize, username) }}
            >
              {username}
            </span>
            <span className="h-px w-[186px]" style={{ background: v.line }} />
          </div>

          {/* Six stats, two columns */}
          <dl className="absolute top-[266px] right-[32px] left-[32px] m-0 grid grid-flow-col grid-cols-2 grid-rows-[repeat(3,24px)] gap-y-[3px]">
            {column(stats.slice(0, 3), true)}
            {column(stats.slice(3, 6), false)}
          </dl>

          {v.tag && (
            <div className="absolute top-[352px] right-0 left-0 flex justify-center">
              <span
                className="rounded-[2px] px-[7px] py-[2px] pl-[calc(7px+0.18em)] text-[9.5px] leading-[1.3] font-extrabold tracking-[0.18em]"
                style={{ background: v.tagBg, color: v.tagFg }}
              >
                {v.tag}
              </span>
            </div>
          )}
        </div>

        {/* Outline and inner line, drawn over the face so the full stroke shows */}
        <svg
          aria-hidden="true"
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="absolute top-0 left-0 overflow-visible"
          style={{ filter: v.glow }}
        >
          <defs>
            <linearGradient id={edgeId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={v.edgeA} />
              <stop offset="0.5" stopColor={v.edgeB} />
              <stop offset="1" stopColor={v.edgeA} />
            </linearGradient>
          </defs>
          <path d={OUTLINE} fill="none" stroke={`url(#${edgeId})`} strokeWidth={4} />
          <path
            d={OUTLINE}
            transform="translate(9 10) scale(0.931 0.95)"
            fill="none"
            stroke={v.edgeA}
            strokeOpacity={0.55}
            strokeWidth={1.2}
          />
        </svg>
      </div>
    </figure>
  );
}
