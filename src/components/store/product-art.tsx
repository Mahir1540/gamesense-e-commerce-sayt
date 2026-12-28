import type { ArtKind } from "@/lib/labels";
import { cn } from "@/lib/utils";

/**
 * Real məhsul şəkli yüklənənə qədər göstərilən orijinal illüstrasiya.
 * Heç bir brendin fotosu və ya loqosu istifadə olunmur.
 */
const body = "#1b2740",
  dark = "#0d1527",
  edge = "#3a4d78",
  glow = "#0a66ff",
  light = "#8fb6ff";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const ART: Record<Exclude<ArtKind, "game">, React.ReactNode> = {
  mouse: (
    <g transform="rotate(18 120 120)">
      <path
        d="M120 38c34 0 48 26 48 62v48c0 34-18 56-48 56s-48-22-48-56v-48c0-36 14-62 48-62Z"
        fill={body}
        stroke={edge}
        strokeWidth="2"
      />
      <path d="M74 112c14 8 30 11 46 11s32-3 46-11" fill="none" stroke={edge} strokeWidth="2" />
      <path d="M120 38v85" stroke={edge} strokeWidth="2" />
      <rect x="112" y="62" width="16" height="34" rx="8" fill={dark} stroke={glow} strokeWidth="2" />
      <path
        d="M82 158c6 22 20 34 38 34s32-12 38-34"
        fill="none"
        stroke={glow}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M76 126v22M76 154v10" stroke={light} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  keyboard: (
    <g transform="rotate(-9 120 120)">
      <rect x="18" y="72" width="204" height="96" rx="10" fill={body} stroke={edge} strokeWidth="2" />
      {range(4).map((r) =>
        range(12).map((c) => {
          const lit = (r === 1 && c === 2) || (r === 2 && c >= 1 && c <= 3);
          return (
            <rect
              key={`${r}-${c}`}
              x={27 + c * 15.6}
              y={81 + r * 16}
              width="13"
              height="13"
              rx="2.5"
              fill={lit ? glow : dark}
            />
          );
        }),
      )}
      {[
        [27, 28],
        [58, 13],
        [73.8, 75],
        [152, 13],
        [168, 45],
      ].map(([x, w]) => (
        <rect key={x} x={x} y="145" width={w} height="13" rx="2.5" fill={dark} />
      ))}
      <path d="M30 174h180" stroke={glow} strokeWidth="4" strokeLinecap="round" opacity=".8" />
    </g>
  ),
  headset: (
    <g>
      <path d="M58 132v-14a62 62 0 0 1 124 0v14" fill="none" stroke={edge} strokeWidth="14" />
      <path d="M58 128v-10a62 62 0 0 1 124 0v10" fill="none" stroke={body} strokeWidth="9" />
      <rect x="40" y="116" width="38" height="64" rx="16" fill={body} stroke={edge} strokeWidth="2" />
      <rect x="162" y="116" width="38" height="64" rx="16" fill={body} stroke={edge} strokeWidth="2" />
      <rect x="50" y="130" width="7" height="36" rx="3.5" fill={glow} />
      <rect x="183" y="130" width="7" height="36" rx="3.5" fill={glow} />
      <path d="M62 180c4 18 22 26 46 24" fill="none" stroke={edge} strokeWidth="5" strokeLinecap="round" />
      <rect x="104" y="196" width="24" height="13" rx="6.5" fill={dark} stroke={light} strokeWidth="2" />
    </g>
  ),
  mousepad: (
    <g>
      <path d="M22 158 66 82h152l-44 76Z" fill={body} stroke={edge} strokeWidth="2" strokeLinejoin="round" />
      <path d="M22 158v6h152l44-76v-6l-44 76Z" fill={dark} />
      <path d="m42 148 34-58h36l-34 58Z" fill={glow} opacity=".85" />
      <path d="m90 148 34-58h10l-34 58Z" fill={light} opacity=".6" />
      <ellipse
        cx="164"
        cy="116"
        rx="15"
        ry="21"
        transform="rotate(30 164 116)"
        fill={dark}
        stroke={edge}
        strokeWidth="2"
      />
    </g>
  ),
  mic: (
    <g>
      <rect x="88" y="40" width="64" height="100" rx="32" fill={body} stroke={edge} strokeWidth="2" />
      {range(5).map((i) => (
        <path
          key={i}
          d={`M100 ${66 + i * 13}h40`}
          stroke={i === 2 ? glow : edge}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <path
        d="M74 104v6a46 46 0 0 0 92 0v-6"
        fill="none"
        stroke={edge}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M120 156v30" stroke={edge} strokeWidth="7" />
      <rect x="82" y="186" width="76" height="12" rx="6" fill={body} stroke={glow} strokeWidth="2" />
    </g>
  ),
  cable: (
    <g fill="none" strokeLinecap="round">
      <path
        d="M48 176c-22-44 30-60 30-30s34 26 34 0-34-26-34 0 62 28 62 0-34-26-34 0 62 28 62 0-34-28-34 0c0 34 62 20 58-54"
        stroke={glow}
        strokeWidth="7"
      />
      <rect x="178" y="58" width="28" height="36" rx="5" fill={body} stroke={edge} strokeWidth="2" />
      <rect x="185" y="42" width="14" height="16" rx="3" fill={dark} stroke={light} strokeWidth="2" />
      <rect x="36" y="172" width="28" height="30" rx="5" fill={body} stroke={edge} strokeWidth="2" />
    </g>
  ),
  set: (
    <g>
      <rect x="52" y="36" width="136" height="82" rx="6" fill={dark} stroke={edge} strokeWidth="3" />
      <path d="m84 100 34-50h28l-34 50Z" fill={glow} />
      <path d="m122 100 34-50h10l-34 50Z" fill={light} opacity=".7" />
      <path d="M120 118v16M96 136h48" stroke={edge} strokeWidth="6" strokeLinecap="round" />
      <rect x="30" y="152" width="130" height="44" rx="6" fill={body} stroke={edge} strokeWidth="2" />
      {range(3).map((r) =>
        range(9).map((c) => (
          <rect
            key={`${r}-${c}`}
            x={37 + c * 13.2}
            y={158 + r * 11.5}
            width="10.5"
            height="9"
            rx="2"
            fill={(r + c) % 5 === 0 ? glow : dark}
          />
        )),
      )}
      <rect x="176" y="150" width="32" height="48" rx="16" fill={body} stroke={edge} strokeWidth="2" />
      <path d="M192 158v12" stroke={glow} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
};

export function ProductArt({ kind, title, className }: { kind: ArtKind; title: string; className?: string }) {
  if (kind === "game") {
    return (
      <div
        aria-hidden
        className={cn(
          "relative flex size-full items-end overflow-hidden bg-[linear-gradient(150deg,#14305f,#0b1428_55%,#070b16)] p-3",
          className,
        )}
      >
        <span className="bg-primary/50 absolute -top-6 -right-10 h-[140%] w-16 rotate-[32deg]" />
        <span className="bg-accent/40 absolute -top-6 right-10 h-[140%] w-3 rotate-[32deg]" />
        <span
          lang="en"
          className="display relative text-[clamp(0.95rem,9cqw,1.5rem)] text-white uppercase italic"
        >
          {title}
        </span>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 240 240" aria-hidden className={cn("size-full", className)}>
      <path d="M150 0h90v240H18Z" fill={glow} opacity=".07" />
      {ART[kind]}
    </svg>
  );
}
