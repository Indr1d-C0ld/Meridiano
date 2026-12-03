import { useEffect, useRef } from "react";
import { CompassRose } from "@/components/ornaments";

const R = 132;
const C = 200;
const LINES = 12;

/**
 * An antique terrestrial globe on a brass meridian ring, slowly turning, set
 * over a compass rose. Meridians are ellipses whose horizontal radius follows
 * cos(longitude + time); one meridian — "yours" — is drawn in rubric red.
 */
export function MeridianGlobe({ className = "" }: { className?: string }) {
  const refs = useRef<(SVGEllipseElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = reduce ? 0.35 : ((now - start) / 1000) * 0.12;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const lon = (i / LINES) * Math.PI + t;
        el.setAttribute("rx", (Math.abs(Math.cos(lon)) * R).toFixed(2));
        const front = Math.sin(lon) > 0;
        el.setAttribute("stroke-opacity", (front ? (i === 4 ? 0.95 : 0.5) : 0.12).toFixed(2));
      });
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const parallels = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];

  return (
    <div className={`relative ${className}`}>
      <CompassRose className="absolute inset-0 h-full w-full opacity-60" />
      <svg viewBox="0 0 400 400" className="relative h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="globe-fill" cx="36%" cy="30%" r="80%">
            <stop offset="0%" stopColor="var(--color-card)" />
            <stop offset="70%" stopColor="var(--color-paper-2)" />
            <stop
              offset="100%"
              stopColor="color-mix(in oklab, var(--color-paper-2) 70%, var(--color-ink))"
            />
          </radialGradient>
          <pattern
            id="globe-hatch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-30)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="5"
              stroke="var(--color-ink)"
              strokeOpacity="0.22"
              strokeWidth="0.8"
            />
          </pattern>
          <clipPath id="globe-clip">
            <circle cx={C} cy={C} r={R} />
          </clipPath>
        </defs>

        <g transform={`rotate(-18 ${C} ${C})`}>
          <circle cx={C} cy={C} r={R} fill="url(#globe-fill)" />
          {/* night side, hatched like an engraving */}
          <g clipPath="url(#globe-clip)">
            <path
              d={`M${C + R * 0.25} ${C - R - 4} A ${R} ${R} 0 0 1 ${C + R * 0.25} ${C + R + 4} A ${R * 0.8} ${R} 0 0 0 ${C + R * 0.25} ${C - R - 4} Z`}
              transform={`translate(${R * 0.35} 0)`}
              fill="url(#globe-hatch)"
            />
          </g>
          {parallels.map((k) => {
            const y = C + k * R;
            const rx = Math.round(Math.sqrt(1 - k * k) * R * 100) / 100;
            return (
              <ellipse
                key={k}
                cx={C}
                cy={y}
                rx={rx}
                ry={rx * 0.16}
                fill="none"
                stroke={k === 0 ? "var(--color-accent-2)" : "var(--color-ink)"}
                strokeOpacity={k === 0 ? 0.6 : 0.22}
                strokeWidth={k === 0 ? 1.2 : 0.8}
                strokeDasharray={k === 0 ? "4 3" : undefined}
              />
            );
          })}
          {Array.from({ length: LINES }, (_, i) => (
            <ellipse
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              cx={C}
              cy={C}
              rx={R}
              ry={R}
              fill="none"
              stroke={i === 4 ? "var(--color-accent-2)" : "var(--color-ink)"}
              strokeWidth={i === 4 ? 2.2 : 0.9}
            />
          ))}
          <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-ink)" strokeWidth={1.4} />

          {/* brass meridian ring with degrees */}
          <circle
            cx={C}
            cy={C}
            r={R + 14}
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth={9}
            strokeOpacity={0.55}
          />
          <circle
            cx={C}
            cy={C}
            r={R + 9.5}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth={0.8}
          />
          <circle
            cx={C}
            cy={C}
            r={R + 18.5}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth={0.8}
          />
          {Array.from({ length: 72 }, (_, i) => (
            <line
              key={i}
              x1={C}
              y1={C - R - 9.5}
              x2={C}
              y2={C - R - (i % 6 === 0 ? 18.5 : 13)}
              stroke="var(--color-ink)"
              strokeWidth={0.6}
              transform={`rotate(${i * 5} ${C} ${C})`}
            />
          ))}
          <line
            x1={C}
            y1={C - R - 34}
            x2={C}
            y2={C + R + 34}
            stroke="var(--color-ink)"
            strokeWidth={1.4}
          />
          <circle cx={C} cy={C - R - 36} r={4} fill="var(--color-gold)" stroke="var(--color-ink)" />
          <circle cx={C} cy={C + R + 36} r={4} fill="var(--color-gold)" stroke="var(--color-ink)" />
        </g>
      </svg>
    </div>
  );
}
