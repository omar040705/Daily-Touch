// Card designs. The base tiers come from the overall; every other design is picked by the
// equipped frame's file name (`frames/<slug>.svg` in the cosmetics bucket), so a new frame only
// needs a seed entry whose slug matches a key in FRAME_VARIANTS.

export type Motif =
  | 'facets'
  | 'grid'
  | 'goldbar'
  | 'slashes'
  | 'deco'
  | 'streaks'
  | 'neonline'
  | 'ribbons'
  | 'brush'
  | 'rings'
  | 'chevrons'
  | 'stadium'
  | 'facetribbon'
  | 'moon'
  | 'snow'
  | 'grain'
  | 'stripes'
  | 'holo'
  | 'none';

export type CardVariant = {
  motif: Motif;
  /** CSS background of the card face. */
  bg: string;
  /** Motif colours. */
  c1: string;
  c2: string;
  c3: string;
  /** Outline gradient stops. */
  edgeA: string;
  edgeB: string;
  /** CSS filter on the outline (a glow), or 'none'. */
  glow: string;
  ink: string;
  sub: string;
  accent: string;
  photo: string;
  line: string;
  tag: string;
  tagBg: string;
  tagFg: string;
  numFont: string;
  numWeight: number;
  numStyle: 'normal' | 'italic';
  numSize: number;
  nameFont: string;
  nameSize: number;
};

const CARD = 'var(--font-card-face), sans-serif';
const SERIF = 'var(--font-serif), serif';
const BUNGEE = 'var(--font-bungee), sans-serif';

function v(
  o: Omit<
    CardVariant,
    'numFont' | 'numWeight' | 'numStyle' | 'numSize' | 'nameFont' | 'nameSize' | 'glow' | 'c3'
  > &
    Partial<CardVariant>,
): CardVariant {
  return {
    numFont: CARD,
    numWeight: 800,
    numStyle: 'normal',
    numSize: 58,
    nameFont: CARD,
    nameSize: 27,
    glow: 'none',
    c3: '#ffffff',
    ...o,
  };
}

export const TIER_VARIANTS = {
  bronze: v({
    motif: 'facets',
    bg: 'linear-gradient(160deg,#edc29c 0%,#b8794c 48%,#8a5230 100%)',
    c1: '#ffffff',
    c2: '#5a2e14',
    edgeA: '#f6d3af',
    edgeB: '#7a4626',
    ink: '#24120a',
    sub: '#4a2a16',
    accent: '#24120a',
    photo: 'rgba(60,30,12,0.24)',
    line: 'rgba(36,18,10,0.35)',
    tag: 'BRONZE',
    tagBg: '#24120a',
    tagFg: '#f6d3af',
  }),
  silver: v({
    motif: 'facets',
    bg: 'linear-gradient(160deg,#f7f9fb 0%,#c2c8d0 48%,#8f97a1 100%)',
    c1: '#ffffff',
    c2: '#3a424d',
    edgeA: '#ffffff',
    edgeB: '#6e7680',
    ink: '#151a20',
    sub: '#38404a',
    accent: '#151a20',
    photo: 'rgba(20,26,34,0.2)',
    line: 'rgba(21,26,32,0.32)',
    tag: 'SILVER',
    tagBg: '#151a20',
    tagFg: '#e8ecf0',
  }),
  gold: v({
    motif: 'facets',
    bg: 'linear-gradient(160deg,#fcefbe 0%,#e3b955 48%,#b5852a 100%)',
    c1: '#ffffff',
    c2: '#6b4e12',
    edgeA: '#fff1be',
    edgeB: '#9c7421',
    ink: '#241b05',
    sub: '#4f3d12',
    accent: '#241b05',
    photo: 'rgba(70,50,8,0.22)',
    line: 'rgba(36,27,5,0.35)',
    tag: 'GOLD',
    tagBg: '#241b05',
    tagFg: '#fbe7a6',
  }),
} satisfies Record<string, CardVariant>;

export const FRAME_VARIANTS: Record<string, CardVariant> = {
  // The two cheapest shop frames reuse the base looks.
  silver: TIER_VARIANTS.silver,
  gold: TIER_VARIANTS.gold,
  neon: v({
    motif: 'grid',
    bg: 'radial-gradient(90% 50% at 50% 44%, #1e3308 0%, #050807 70%)',
    c1: '#b8f23a',
    c2: '#e8ffb8',
    edgeA: '#d6ff7a',
    edgeB: '#6fa615',
    glow: 'drop-shadow(0 0 6px rgba(184,242,58,0.8))',
    ink: '#f1ffd6',
    sub: '#c4e39a',
    accent: '#b8f23a',
    photo: 'rgba(241,255,214,0.16)',
    line: 'rgba(184,242,58,0.45)',
    tag: 'NEON',
    tagBg: '#b8f23a',
    tagFg: '#050807',
  }),
  'inform-black': v({
    motif: 'goldbar',
    bg: 'linear-gradient(180deg,#1c1c1e 0%,#060607 100%)',
    c1: '#d9b45a',
    c2: '#6b5420',
    edgeA: '#f1d58a',
    edgeB: '#6b5420',
    ink: '#ffffff',
    sub: '#d8d0bc',
    accent: '#f1d58a',
    photo: 'rgba(255,255,255,0.16)',
    line: 'rgba(241,213,138,0.45)',
    tag: 'IN FORM',
    tagBg: '#d9b45a',
    tagFg: '#0b0b0c',
  }),
  hero: v({
    motif: 'slashes',
    bg: 'linear-gradient(170deg,#3b1a7a 0%,#1a0b3d 60%,#0d0620 100%)',
    c1: '#7e4dff',
    c2: '#c9a8ff',
    edgeA: '#d9c6ff',
    edgeB: '#4b2a9e',
    ink: '#f3edff',
    sub: '#c9b8f2',
    accent: '#d9c6ff',
    photo: 'rgba(243,237,255,0.14)',
    line: 'rgba(201,168,255,0.45)',
    tag: 'HERO',
    tagBg: '#c9a8ff',
    tagFg: '#1a0b3d',
  }),
  icon: v({
    motif: 'deco',
    bg: 'linear-gradient(170deg,#ffffff 0%,#f1ece0 55%,#e2d8c0 100%)',
    c1: '#b99a52',
    c2: '#e2cc8e',
    edgeA: '#ead59c',
    edgeB: '#a88843',
    ink: '#2a2214',
    sub: '#5e4e2f',
    accent: '#8a6a2b',
    photo: 'rgba(122,90,30,0.18)',
    line: 'rgba(138,106,43,0.45)',
    numFont: SERIF,
    numWeight: 400,
    numStyle: 'italic',
    numSize: 66,
    tag: 'ICON',
    tagBg: '#2a2214',
    tagFg: '#ead59c',
  }),

  // Special cards from the design canvas (sold in the Locker Room, see src/db/seed/cosmetics.ts).
  'future-star': v({
    motif: 'streaks',
    bg: 'linear-gradient(170deg,#7a1e8e 0%,#3a0d5a 50%,#14052a 100%)',
    c1: '#ff4fa0',
    c2: '#ff9a3d',
    edgeA: '#d6ff7a',
    edgeB: '#7aa61a',
    ink: '#ffffff',
    sub: '#e6cbf2',
    accent: '#d6ff7a',
    photo: 'rgba(255,255,255,0.16)',
    line: 'rgba(214,255,122,0.5)',
    tag: 'FUTURE STAR',
    tagBg: '#d6ff7a',
    tagFg: '#14052a',
  }),
  breakthrough: v({
    motif: 'neonline',
    bg: 'linear-gradient(180deg,#071433 0%,#030716 100%)',
    c1: '#ff3da8',
    c2: '#3be8ff',
    edgeA: '#7ff2ff',
    edgeB: '#1a7fa0',
    glow: 'drop-shadow(0 0 6px rgba(59,232,255,0.8))',
    ink: '#e8fcff',
    sub: '#a6dcea',
    accent: '#3be8ff',
    photo: 'rgba(232,252,255,0.14)',
    line: 'rgba(59,232,255,0.45)',
    tag: 'BREAKTHROUGH',
    tagBg: '#3be8ff',
    tagFg: '#030716',
  }),
  streak: v({
    motif: 'ribbons',
    bg: 'linear-gradient(170deg,#ff8a1f 0%,#e2401f 45%,#7a0e2e 100%)',
    c1: '#5a0a1e',
    c2: '#ffc24a',
    c3: '#ffffff',
    edgeA: '#ffd27a',
    edgeB: '#b8321a',
    ink: '#fff4e6',
    sub: '#ffe0c4',
    accent: '#ffffff',
    photo: 'rgba(255,244,230,0.18)',
    line: 'rgba(255,244,230,0.5)',
    tag: '7-DAY STREAK',
    tagBg: '#2a0610',
    tagFg: '#ffc24a',
  }),
  'matchday-mvp': v({
    motif: 'brush',
    bg: 'linear-gradient(180deg,#f7a23a 0%,#e87a16 55%,#c25a0a 100%)',
    c1: '#c4560a',
    c2: '#ffd49a',
    edgeA: '#ffe0b0',
    edgeB: '#b8560e',
    ink: '#1e0e02',
    sub: '#40210a',
    accent: '#1e0e02',
    photo: 'rgba(30,14,2,0.2)',
    line: 'rgba(30,14,2,0.35)',
    tag: 'MATCHDAY MVP',
    tagBg: '#1e0e02',
    tagFg: '#ffc170',
  }),
  milestone: v({
    motif: 'rings',
    bg: 'linear-gradient(170deg,#e04fd8 0%,#a22bb8 50%,#5a1278 100%)',
    c1: '#ffe3f8',
    c2: '#ffe3f8',
    edgeA: '#ffc2f2',
    edgeB: '#8a1e9e',
    ink: '#ffffff',
    sub: '#fbe0f6',
    accent: '#ffffff',
    photo: 'rgba(255,255,255,0.18)',
    line: 'rgba(255,255,255,0.45)',
    tag: 'MILESTONE',
    tagBg: '#3a0a4e',
    tagFg: '#ffc2f2',
  }),
  'months-best': v({
    motif: 'chevrons',
    bg: 'linear-gradient(180deg,#2a0838 0%,#170420 100%)',
    c1: '#8e3bc4',
    c2: '#5fe3e0',
    edgeA: '#7ff0ec',
    edgeB: '#1f7a8c',
    ink: '#f6ecff',
    sub: '#cdb4e0',
    accent: '#5fe3e0',
    photo: 'rgba(246,236,255,0.14)',
    line: 'rgba(95,227,224,0.45)',
    tag: 'MONTH’S BEST',
    tagBg: '#5fe3e0',
    tagFg: '#170420',
  }),
  floodlights: v({
    motif: 'stadium',
    bg: 'radial-gradient(70% 32% at 50% 57%, rgba(42,107,255,0.75) 0%, rgba(42,107,255,0) 70%), linear-gradient(180deg,#0b1650 0%,#050a2a 100%)',
    c1: '#7fe3ff',
    c2: '#3b6bff',
    edgeA: '#9fc6ff',
    edgeB: '#2a3fa8',
    ink: '#eaf3ff',
    sub: '#b4c8f0',
    accent: '#7fe3ff',
    photo: 'rgba(234,243,255,0.14)',
    line: 'rgba(127,184,255,0.45)',
    tag: 'FLOODLIGHTS',
    tagBg: '#7fe3ff',
    tagFg: '#050a2a',
  }),
  'road-to-99': v({
    motif: 'facetribbon',
    bg: 'linear-gradient(180deg,#141414 0%,#000000 100%)',
    c1: '#ff9a1f',
    c2: '#ffd23b',
    edgeA: '#f0b15a',
    edgeB: '#7a4a12',
    ink: '#ffffff',
    sub: '#d8ccb8',
    accent: '#ffb547',
    photo: 'rgba(255,255,255,0.14)',
    line: 'rgba(255,181,71,0.45)',
    tag: 'ROAD TO 99',
    tagBg: '#ff9a1f',
    tagFg: '#000000',
  }),
  'night-session': v({
    motif: 'moon',
    bg: 'linear-gradient(180deg,#3e1616 0%,#1c0a0a 55%,#0a0505 100%)',
    c1: '#f2c9a0',
    c2: '#d99a7a',
    edgeA: '#d69a78',
    edgeB: '#5a2a1a',
    ink: '#fbede3',
    sub: '#dcc0b0',
    accent: '#f2c9a0',
    photo: 'rgba(251,237,227,0.14)',
    line: 'rgba(242,201,160,0.4)',
    tag: 'NIGHT SESSION',
    tagBg: '#f2c9a0',
    tagFg: '#1c0a0a',
  }),
  winter: v({
    motif: 'snow',
    bg: 'linear-gradient(180deg,#c8161f 0%,#8e0e15 60%,#5a070c 100%)',
    c1: '#ffffff',
    c2: '#ffffff',
    edgeA: '#ffffff',
    edgeB: '#b8a8a8',
    ink: '#fff4f4',
    sub: '#f8d4d4',
    accent: '#ffffff',
    photo: 'rgba(255,244,244,0.16)',
    line: 'rgba(255,244,244,0.45)',
    tag: 'WINTER',
    tagBg: '#ffffff',
    tagFg: '#8e0e15',
  }),
  flashback: v({
    motif: 'grain',
    bg: 'linear-gradient(180deg,#ddbc94 0%,#bda07e 45%,#7aa49e 100%)',
    c1: '#3a2a1a',
    c2: '#3a2a1a',
    edgeA: '#f3e2c6',
    edgeB: '#7a6248',
    ink: '#15100a',
    sub: '#33281c',
    accent: '#15100a',
    photo: 'rgba(58,42,26,0.2)',
    line: 'rgba(21,16,10,0.35)',
    tag: 'FLASHBACK',
    tagBg: '#15100a',
    tagFg: '#f3e2c6',
  }),
  'sunday-94': v({
    motif: 'stripes',
    bg: '#1d2b53',
    c1: '#e4572e',
    c2: '#f3a712',
    c3: '#f7eeda',
    edgeA: '#f7eeda',
    edgeB: '#b8ae98',
    ink: '#f7eeda',
    sub: '#dcd3bf',
    accent: '#f3a712',
    photo: 'rgba(247,238,218,0.14)',
    line: 'rgba(247,238,218,0.4)',
    numFont: BUNGEE,
    numWeight: 400,
    numSize: 44,
    nameFont: BUNGEE,
    nameSize: 20,
    tag: 'SUNDAY ’94',
    tagBg: '#f3a712',
    tagFg: '#1d2b53',
  }),
  prism: v({
    motif: 'holo',
    bg: 'linear-gradient(180deg, rgba(18,14,28,0.25) 0%, rgba(18,14,28,0.88) 58%), conic-gradient(from 210deg at 50% 36%, #ff6bd5, #7c6bff, #3be8ff, #b8f23a, #ffd23b, #ff6bd5)',
    c1: '#ffffff',
    c2: '#ffffff',
    edgeA: '#ffffff',
    edgeB: '#b9a8ff',
    glow: 'drop-shadow(0 0 5px rgba(215,201,255,0.7))',
    ink: '#ffffff',
    sub: '#e2dafa',
    accent: '#ffffff',
    photo: 'rgba(255,255,255,0.2)',
    line: 'rgba(255,255,255,0.5)',
    tag: 'PRISM',
    tagBg: '#ffffff',
    tagFg: '#120e1c',
  }),
};

/** A dark face for a frame whose slug has no design yet: its SVG is drawn as the art. */
export const UNKNOWN_FRAME_VARIANT = v({
  motif: 'none',
  bg: '#11151a',
  c1: '#ffffff',
  c2: '#ffffff',
  edgeA: '#a3acb7',
  edgeB: '#2a3039',
  ink: '#ffffff',
  sub: '#c8cfd8',
  accent: '#ffffff',
  photo: 'rgba(255,255,255,0.14)',
  line: 'rgba(255,255,255,0.35)',
  tag: '',
  tagBg: 'transparent',
  tagFg: 'transparent',
});

/** `frames/inform-black.svg` (or a full URL to it) → `inform-black`. */
export function frameSlug(frameUrl: string): string {
  const last = frameUrl.split('?')[0].split('/').pop() ?? '';
  return decodeURIComponent(last)
    .replace(/\.svg$/i, '')
    .toLowerCase();
}
