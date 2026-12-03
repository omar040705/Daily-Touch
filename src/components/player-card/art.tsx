// The background artwork for each card design, drawn on a 260 × 380 grid and stretched to the
// card's 260 × 400 face.
import type { CardVariant } from './variants';

const SVG = {
  'aria-hidden': true,
  width: 260,
  height: 400,
  viewBox: '0 0 260 380',
  preserveAspectRatio: 'none',
  className: 'pointer-events-none absolute inset-0',
} as const;

const DIVIDER = 'M0 236 H260';

export function CardArt({ v }: { v: CardVariant }) {
  const { c1, c2, c3 } = v;
  switch (v.motif) {
    case 'facets':
      return (
        <svg {...SVG}>
          <polygon points="0,40 130,0 260,40 260,150 150,92" fill={c1} fillOpacity={0.28} />
          <polygon points="0,60 112,172 0,236" fill={c2} fillOpacity={0.16} />
          <polygon points="260,120 142,204 260,262" fill={c1} fillOpacity={0.18} />
          <polygon points="40,0 200,0 120,124" fill={c1} fillOpacity={0.22} />
          <polygon points="0,236 130,300 260,262 260,380 0,380" fill={c2} fillOpacity={0.12} />
        </svg>
      );
    case 'grid':
      return (
        <svg {...SVG}>
          <ellipse cx="130" cy="168" rx="120" ry="16" fill={c1} fillOpacity={0.25} />
          <path d="M0 168 H260" stroke={c2} strokeWidth={1.5} strokeOpacity={0.8} />
          <path
            d="M130 168 L-80 380 M130 168 L10 380 M130 168 L85 380 M130 168 L175 380 M130 168 L250 380 M130 168 L340 380 M0 184 H260 M0 206 H260 M0 236 H260 M0 276 H260 M0 330 H260"
            stroke={c1}
            strokeOpacity={0.28}
          />
          <path
            d="M18 60 L30 48 L42 60 L30 72 Z M210 98 l6 -6 l6 6 l-6 6 Z"
            fill="none"
            stroke={c1}
            strokeWidth={1.4}
            strokeOpacity={0.7}
          />
        </svg>
      );
    case 'goldbar':
      return (
        <svg {...SVG}>
          <rect x="146" y="0" width="64" height="236" fill={c1} />
          <path
            d="M146 30 L210 -34 M146 60 L210 -4 M146 90 L210 26 M146 120 L210 56 M146 150 L210 86 M146 180 L210 116 M146 210 L210 146 M146 240 L210 176"
            stroke={c2}
            strokeOpacity={0.45}
            strokeWidth={2}
          />
          <rect x="140" y="0" width="2" height="236" fill={c1} fillOpacity={0.6} />
          <rect x="214" y="0" width="2" height="236" fill={c1} fillOpacity={0.6} />
          <path d={DIVIDER} stroke={c1} strokeOpacity={0.35} />
        </svg>
      );
    case 'slashes':
      return (
        <svg {...SVG}>
          <path
            d="M-20 270 C60 210 140 160 290 70 L290 112 C150 190 70 240 -20 310 Z"
            fill={c1}
            fillOpacity={0.5}
          />
          <path
            d="M-20 172 C80 124 160 74 290 -8 L290 22 C170 92 90 142 -20 202 Z"
            fill={c2}
            fillOpacity={0.3}
          />
          <path
            d="M-20 330 C90 290 170 250 290 190 L290 204 C170 266 90 306 -20 344 Z"
            fill={c2}
            fillOpacity={0.25}
          />
        </svg>
      );
    case 'deco':
      return (
        <svg {...SVG}>
          <circle cx="130" cy="150" r="80" fill="none" stroke={c1} strokeOpacity={0.35} />
          <circle cx="130" cy="150" r="104" fill="none" stroke={c1} strokeOpacity={0.28} />
          <circle
            cx="130"
            cy="150"
            r="128"
            fill="none"
            stroke={c2}
            strokeOpacity={0.4}
            strokeWidth={6}
          />
          <path
            d="M130 0 V300 M0 150 H260 M38 58 L222 242 M222 58 L38 242"
            stroke={c1}
            strokeOpacity={0.16}
          />
          <path d={DIVIDER} stroke={c1} strokeOpacity={0.5} />
        </svg>
      );
    case 'streaks':
      return (
        <svg {...SVG}>
          <polygon points="46,-10 64,-10 -6,200 -24,200" fill={c1} fillOpacity={0.55} />
          <polygon points="196,-10 232,-10 122,300 86,300" fill={c2} fillOpacity={0.3} />
          <polygon points="250,50 262,50 202,262 190,262" fill={c1} fillOpacity={0.6} />
          <polygon points="120,-10 128,-10 40,260 32,260" fill={c2} fillOpacity={0.45} />
        </svg>
      );
    case 'neonline':
      return (
        <svg {...SVG} style={{ filter: `drop-shadow(0 0 4px ${c1})` }}>
          <polyline
            points="14,170 52,136 80,156 118,104 156,138 196,90 246,118"
            fill="none"
            stroke={c1}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points="14,188 60,160 92,176 130,130 168,160 212,116 248,140"
            fill="none"
            stroke={c2}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="196" cy="90" r="11" fill="none" stroke={c2} strokeWidth={2.5} />
          <path
            d="M54 78 l10 -18 M70 86 l20 -8 M46 94 l-18 -6 M190 58 l4 -16 M214 70 l14 -10"
            stroke={c1}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path d={DIVIDER} stroke={c2} strokeOpacity={0.5} />
        </svg>
      );
    case 'ribbons':
      return (
        <svg {...SVG}>
          <path
            d="M-20 236 C80 150 160 270 290 120"
            fill="none"
            stroke={c1}
            strokeWidth={30}
            strokeOpacity={0.65}
          />
          <path
            d="M-20 274 C70 212 170 304 290 172"
            fill="none"
            stroke={c2}
            strokeWidth={14}
            strokeOpacity={0.75}
          />
          <path
            d="M-20 196 C90 112 150 214 290 80"
            fill="none"
            stroke={c3}
            strokeWidth={5}
            strokeOpacity={0.8}
          />
          <path
            d="M-20 160 C90 84 160 170 290 46"
            fill="none"
            stroke={c1}
            strokeWidth={10}
            strokeOpacity={0.4}
          />
        </svg>
      );
    case 'brush':
      return (
        <svg {...SVG}>
          <path
            d="M-10 156 L270 108"
            stroke={c1}
            strokeWidth={22}
            strokeDasharray="46 6 84 10 30 8 60 4"
            strokeOpacity={0.7}
          />
          <path
            d="M-10 190 L270 142"
            stroke={c1}
            strokeWidth={12}
            strokeDasharray="30 8 70 6 50 12"
            strokeOpacity={0.55}
          />
          <path
            d="M-10 124 L270 84"
            stroke={c2}
            strokeWidth={8}
            strokeDasharray="60 10 26 6 90 8"
            strokeOpacity={0.6}
          />
          <path
            d="M-10 214 L270 172"
            stroke={c2}
            strokeWidth={4}
            strokeDasharray="20 6 40 10"
            strokeOpacity={0.5}
          />
          <rect x="0" y="236" width="260" height="144" fill={c1} fillOpacity={0.25} />
        </svg>
      );
    case 'rings':
      return (
        <svg {...SVG}>
          <circle cx="130" cy="96" r="30" fill={c1} fillOpacity={0.18} />
          {[56, 84, 114, 146].map((r, i) => (
            <circle
              key={r}
              cx="130"
              cy="96"
              r={r}
              fill="none"
              stroke={c1}
              strokeOpacity={0.4 - i * 0.1}
              strokeWidth={2}
            />
          ))}
          <path d={DIVIDER} stroke={c1} strokeOpacity={0.4} />
        </svg>
      );
    case 'chevrons':
      return (
        <svg {...SVG}>
          <path
            d="M-10 126 L130 56 L270 126 M-10 170 L130 100 L270 170 M-10 214 L130 144 L270 214"
            fill="none"
            stroke={c1}
            strokeOpacity={0.28}
            strokeWidth={12}
          />
          <path d={DIVIDER} stroke={c2} strokeOpacity={0.6} />
        </svg>
      );
    case 'stadium':
      return (
        <svg {...SVG}>
          <polygon points="96,212 52,0 82,0 112,212" fill={c1} fillOpacity={0.1} />
          <polygon points="164,212 178,0 208,0 148,212" fill={c1} fillOpacity={0.1} />
          <ellipse
            cx="130"
            cy="214"
            rx="104"
            ry="30"
            fill="none"
            stroke={c2}
            strokeOpacity={0.6}
            strokeWidth={2}
          />
          <ellipse cx="130" cy="214" rx="62" ry="17" fill={c1} fillOpacity={0.55} />
          <ellipse cx="130" cy="214" rx="40" ry="10" fill="#ffffff" fillOpacity={0.7} />
          <path
            d="M20 250 h4 M44 262 h3 M70 246 h4 M200 252 h4 M226 264 h3 M180 270 h3 M36 280 h3 M236 236 h3 M14 232 h3"
            stroke="#ffffff"
            strokeOpacity={0.6}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'facetribbon':
      return (
        <svg {...SVG}>
          <path d="M0 150 L260 86 M0 214 L260 150" stroke="#ffffff" strokeOpacity={0.18} />
          <polygon points="0,176 88,124 150,178 260,108 260,142 150,212 88,158 0,208" fill={c1} />
          <polygon points="88,124 150,178 150,212 88,158" fill={c2} />
          <polygon points="0,176 88,124 88,158 0,208" fill={c1} fillOpacity={0.7} />
          <path d={DIVIDER} stroke={c1} strokeOpacity={0.4} />
        </svg>
      );
    case 'moon':
      return (
        <svg {...SVG}>
          <circle cx="178" cy="96" r="76" fill={c1} fillOpacity={0.12} />
          <circle cx="178" cy="96" r="46" fill={c1} fillOpacity={0.85} />
          <circle cx="164" cy="84" r="8" fill={c2} fillOpacity={0.5} />
          <circle cx="192" cy="110" r="5" fill={c2} fillOpacity={0.5} />
          <path d="M30 236 V172 H230 V236" fill="none" stroke={c2} strokeWidth={3} />
          <path
            d="M30 186 H230 M30 200 H230 M30 214 H230 M30 228 H230 M50 172 V236 M70 172 V236 M90 172 V236 M110 172 V236 M130 172 V236 M150 172 V236 M170 172 V236 M190 172 V236 M210 172 V236"
            stroke={c2}
            strokeOpacity={0.25}
          />
        </svg>
      );
    case 'snow':
      return (
        <svg {...SVG}>
          <path
            d="M0 0 H260 V34 C248 40 240 32 230 38 C220 46 212 34 200 40 C188 48 178 34 166 40 C152 48 142 34 130 40 C118 46 108 34 96 40 C84 48 74 34 62 40 C50 46 40 34 28 40 C16 46 8 34 0 38 Z"
            fill={c1}
          />
          {[
            [30, 120, 2],
            [240, 70, 2.5],
            [96, 200, 1.8],
            [220, 180, 2],
            [60, 300, 2],
            [200, 320, 1.6],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={c1} fillOpacity={0.5} />
          ))}
          <path d={DIVIDER} stroke={c1} strokeOpacity={0.35} />
        </svg>
      );
    case 'grain':
      return (
        <svg {...SVG}>
          <rect x="0" y="60" width="260" height="6" fill={c1} fillOpacity={0.07} />
          <rect x="0" y="120" width="260" height="3" fill={c1} fillOpacity={0.07} />
          <rect x="0" y="170" width="260" height="10" fill={c1} fillOpacity={0.05} />
          <rect x="0" y="236" width="260" height="1" fill={c1} fillOpacity={0.35} />
          <circle
            cx="130"
            cy="150"
            r="150"
            fill="none"
            stroke={c1}
            strokeOpacity={0.08}
            strokeWidth={40}
          />
        </svg>
      );
    case 'stripes':
      return (
        <svg {...SVG}>
          <rect x="0" y="222" width="260" height="7" fill={c1} />
          <rect x="0" y="229" width="260" height="7" fill={c2} />
          <path
            d="M0 40 L60 0 M0 80 L120 0 M0 120 L180 0 M0 160 L240 0 M20 180 L260 20"
            stroke={c3}
            strokeOpacity={0.06}
            strokeWidth={14}
          />
        </svg>
      );
    case 'holo':
      return (
        <svg {...SVG}>
          <path
            d="M-20 120 L280 20 M-20 160 L280 60 M-20 260 L280 160"
            stroke="#ffffff"
            strokeOpacity={0.18}
            strokeWidth={18}
          />
          <path d={DIVIDER} stroke="#ffffff" strokeOpacity={0.35} />
        </svg>
      );
    case 'none':
      return null;
  }
}
