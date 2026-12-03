import { useEffect, useRef } from "react";

const R = 150;
const C = 170;
const LINES = 9;

/**
 * Slowly turning wireframe globe: meridians are ellipses whose horizontal
 * radius follows cos(longitude + time). One meridian is highlighted — "yours".
 */
export function MeridianGlobe({ className = "" }: { className?: string }) {
  const refs = useRef<(SVGEllipseElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = reduce ? 0.35 : ((now - start) / 1000) * 0.18;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const lon = (i / LINES) * Math.PI + t;
        const rx = Math.abs(Math.cos(lon)) * R;
        el.setAttribute("rx", rx.toFixed(2));
        // fade meridians as they swing toward the rim
        const front = Math.sin(lon) > 0;
        el.setAttribute("stroke-opacity", (front ? 0.55 : 0.16).toFixed(2));
      });
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const parallels = [-0.66, -0.33, 0, 0.33, 0.66];

  return (
    <svg viewBox="0 0 340 340" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="globe-fill" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="var(--color-card)" />
          <stop offset="100%" stopColor="var(--color-paper-2)" />
        </radialGradient>
      </defs>
      <circle
        cx={C}
        cy={C}
        r={R + 14}
        fill="none"
        stroke="var(--color-line)"
        strokeDasharray="1 6"
      />
      <circle
        cx={C}
        cy={C}
        r={R}
        fill="url(#globe-fill)"
        stroke="var(--color-ink)"
        strokeOpacity={0.5}
      />
      {parallels.map((k) => {
        const y = C + k * R;
        const rx = Math.sqrt(1 - k * k) * R;
        return (
          <ellipse
            key={k}
            cx={C}
            cy={y}
            rx={rx}
            ry={rx * 0.14}
            fill="none"
            stroke="var(--color-ink)"
            strokeOpacity={k === 0 ? 0.4 : 0.18}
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
          stroke={i === 3 ? "var(--color-accent-2)" : "var(--color-ink)"}
          strokeWidth={i === 3 ? 2.2 : 1}
        />
      ))}
      <line
        x1={C}
        y1={C - R - 22}
        x2={C}
        y2={C + R + 22}
        stroke="var(--color-ink)"
        strokeOpacity={0.3}
      />
      <circle cx={C} cy={C - R - 22} r={3} fill="var(--color-ink)" />
    </svg>
  );
}
