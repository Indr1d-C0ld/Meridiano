import { useId, type CSSProperties, type ReactNode } from "react";

/** Roman numerals for plate numbers ("Tavola XII"). */
export function roman(n: number) {
  const table: [number, string][] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let out = "";
  let rest = Math.max(0, Math.floor(n));
  for (const [v, s] of table) {
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  }
  return out;
}

/** A diamond-pointed compass point (two-tone, like on portolan charts). */
function Point({
  angle,
  len,
  width,
  dark,
  light,
  stroke,
}: {
  angle: number;
  len: number;
  width: number;
  dark: string;
  light: string;
  stroke: string;
}) {
  return (
    <g transform={`rotate(${angle})`}>
      <path
        d={`M0 0 L${-width} ${-width * 1.1} L0 ${-len} Z`}
        fill={dark}
        stroke={stroke}
        strokeWidth={0.6}
      />
      <path
        d={`M0 0 L${width} ${-width * 1.1} L0 ${-len} Z`}
        fill={light}
        stroke={stroke}
        strokeWidth={0.6}
      />
    </g>
  );
}

/**
 * The large compass rose of the home page: 32 rhumb lines, a ring of degrees,
 * 16 points in three sizes and a fleur-de-lis to the north. Pure SVG.
 */
export function CompassRose({
  className = "",
  spin = true,
  rhumbs = true,
}: {
  className?: string;
  spin?: boolean;
  rhumbs?: boolean;
}) {
  const ink = "var(--color-ink)";
  const paper = "var(--color-card)";
  const red = "var(--color-accent-2)";
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden="true">
      {rhumbs ? (
        <g stroke={ink} strokeOpacity={0.16} strokeWidth={0.7}>
          {Array.from({ length: 32 }, (_, i) => {
            const a = (i * Math.PI) / 16;
            return (
              <line
                key={i}
                x1={0}
                y1={0}
                x2={Math.round(Math.sin(a) * 20000) / 100}
                y2={Math.round(-Math.cos(a) * 20000) / 100}
                stroke={i % 4 === 0 ? red : ink}
                strokeOpacity={i % 4 === 0 ? 0.28 : 0.14}
              />
            );
          })}
        </g>
      ) : null}
      <g className={spin ? "origin-center animate-spin-slow" : undefined}>
        <circle r={150} fill="none" stroke={ink} strokeWidth={1.2} />
        <circle r={143} fill="none" stroke={ink} strokeWidth={0.6} />
        <circle r={128} fill="none" stroke={ink} strokeWidth={0.6} />
        {ticks.map((deg) => (
          <line
            key={deg}
            x1={0}
            y1={-143}
            x2={0}
            y2={deg % 30 === 0 ? -128 : deg % 10 === 0 ? -134 : -138}
            stroke={ink}
            strokeWidth={deg % 30 === 0 ? 1.1 : 0.6}
            transform={`rotate(${deg})`}
          />
        ))}
        {ticks
          .filter((d) => d % 30 === 0)
          .map((deg) => (
            <text
              key={deg}
              transform={`rotate(${deg}) translate(0 -156)`}
              textAnchor="middle"
              fontSize={9}
              fill={ink}
              fontFamily="var(--font-sc)"
            >
              {deg}
            </text>
          ))}
      </g>
      {/* 16 points: 8 half-winds, 4 intercardinals, 4 cardinals */}
      {Array.from({ length: 8 }, (_, i) => (
        <Point
          key={`h${i}`}
          angle={22.5 + i * 45}
          len={78}
          width={9}
          dark={ink}
          light={paper}
          stroke={ink}
        />
      ))}
      {[45, 135, 225, 315].map((a) => (
        <Point key={`i${a}`} angle={a} len={102} width={14} dark={ink} light={paper} stroke={ink} />
      ))}
      {[0, 90, 180, 270].map((a) => (
        <Point
          key={`c${a}`}
          angle={a}
          len={124}
          width={19}
          dark={a === 0 ? red : ink}
          light={paper}
          stroke={ink}
        />
      ))}
      <circle r={9} fill={paper} stroke={ink} strokeWidth={1} />
      <circle r={3} fill={red} />
      {/* fleur-de-lis to the north */}
      <g transform="translate(0 -176) scale(0.9)" fill={red} stroke={ink} strokeWidth={0.6}>
        <path d="M0 -16 C6 -8 6 0 0 8 C-6 0 -6 -8 0 -16 Z" />
        <path d="M-2 4 C-12 -2 -16 6 -10 10 C-8 6 -5 5 -2 7 Z" />
        <path d="M2 4 C12 -2 16 6 10 10 C8 6 5 5 2 7 Z" />
        <rect x={-7} y={8} width={14} height={3} />
      </g>
      <g fontFamily="var(--font-display)" fontSize={15} fill={ink} textAnchor="middle">
        <text x={190} y={5}>
          E
        </text>
        <text x={-190} y={5}>
          O
        </text>
        <text x={0} y={198}>
          S
        </text>
      </g>
    </svg>
  );
}

/** Corner flourishes for a cartouche (place inside a `relative` element). */
export function Corners({
  color = "var(--color-ink)",
  size = 24,
}: {
  color?: string;
  size?: number;
}) {
  const path =
    "M2 30 L2 8 Q2 2 8 2 L30 2 M7 30 L7 11 Q7 7 11 7 L30 7 M12 12 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0";
  const corner = (style: CSSProperties, rotate: number) => (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ ...style, transform: `rotate(${rotate}deg)` }}
    >
      <path d={path} fill="none" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
  return (
    <>
      {corner({ top: 7, left: 7 }, 0)}
      {corner({ top: 7, right: 7 }, 90)}
      {corner({ bottom: 7, right: 7 }, 180)}
      {corner({ bottom: 7, left: 7 }, 270)}
    </>
  );
}

/** Horizontal ornament: a hairline with a diamond (or a star) at the centre. */
export function Rule({ className = "", star = false }: { className?: string; star?: boolean }) {
  return (
    <div className={`flex items-center gap-3 text-muted ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-line to-line" />
      {star ? (
        <svg viewBox="-10 -10 20 20" className="size-4">
          <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="-6 -6 12 12" className="size-3">
          <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill="none" stroke="currentColor" strokeWidth={1.2} />
        </svg>
      )}
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-line to-line" />
    </div>
  );
}

/** A section title with a plate number in the margin. */
export function Plate({
  n,
  title,
  lead,
  children,
  id,
  className = "",
}: {
  n?: number;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div id={id} className={`scroll-mt-28 ${className}`}>
      <div className="flex items-baseline gap-3">
        {n != null ? <span className="kicker tabular-nums">{roman(n)}.</span> : null}
        <h2 className="font-display text-[1.9rem] leading-tight sm:text-[2.2rem]">{title}</h2>
      </div>
      {lead ? <div className="mt-2 max-w-3xl text-[1.05rem] text-muted">{lead}</div> : null}
      {children}
    </div>
  );
}

/** A small eight-point star used as a marker ("you are here"). */
export function StarMark({
  size = 14,
  color = "var(--color-accent-2)",
}: {
  size?: number;
  color?: string;
}) {
  const id = useId();
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-hidden="true" data-id={id}>
      <path d="M0 -10 L2.2 -2.2 L10 0 L2.2 2.2 L0 10 L-2.2 2.2 L-10 0 L-2.2 -2.2 Z" fill={color} />
      <path
        d="M0 -6 L1.2 -1.2 L6 0 L1.2 1.2 L0 6 L-1.2 1.2 L-6 0 L-1.2 -1.2 Z"
        fill={color}
        transform="rotate(45)"
        opacity={0.6}
      />
    </svg>
  );
}
