import { useMemo, useState } from "react";
import { AXIS_COLOR, PROFILES, type Axis, type Lang } from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";

export type Point4 = { e: number; a: number; c: number; s: number };

type Plane = "ea" | "cs";

const SIZE = 420;
const PAD = 34;
const INNER = SIZE - PAD * 2;

const px = (v: number) => PAD + ((v + 100) / 200) * INNER;
const py = (v: number) => PAD + ((100 - v) / 200) * INNER;

/**
 * Hand-drawn SVG compass: two planes of the four-axis space, the crowd as faint
 * dots, the reference families as diamonds, the observatory mean as a cross and
 * the visitor as a ringed point.
 */
export function CompassPlane({
  you,
  crowd,
  lang,
  mean,
  initialFamilies = false,
  highlight,
}: {
  you: Point4 | null;
  crowd: Point4[];
  lang: Lang;
  mean?: Point4 | null;
  initialFamilies?: boolean;
  highlight?: string;
}) {
  const t = copy(lang);
  const [plane, setPlane] = useState<Plane>("ea");
  const [families, setFamilies] = useState(initialFamilies);
  const [hx, hy]: [Axis, Axis] = plane === "ea" ? ["e", "a"] : ["c", "s"];

  const dots = useMemo(
    () =>
      crowd.map((p, i) => (
        <circle
          key={i}
          cx={px(p[hx])}
          cy={py(p[hy])}
          r={3.2}
          fill="var(--color-muted)"
          fillOpacity={0.28}
        />
      )),
    [crowd, hx, hy],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="tabs" role="tablist">
          {(
            [
              ["ea", t.planeEA],
              ["cs", t.planeCS],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={plane === id}
              onClick={() => setPlane(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-accent)]"
            checked={families}
            onChange={(e) => setFamilies(e.target.checked)}
          />
          {t.showFamilies}
        </label>
      </div>

      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mt-4 w-full max-w-[34rem] mx-auto block select-none"
        role="img"
        aria-label={plane === "ea" ? t.planeEA : t.planeCS}
      >
        <defs>
          <radialGradient id={`glow-${plane}`}>
            <stop offset="0%" stopColor="var(--color-accent-2)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--color-accent-2)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* quadrant tints, coloured by the two axes */}
        <rect
          x={PAD}
          y={PAD}
          width={INNER / 2}
          height={INNER / 2}
          fill={AXIS_COLOR[hy]}
          opacity={0.07}
        />
        <rect
          x={PAD + INNER / 2}
          y={PAD}
          width={INNER / 2}
          height={INNER / 2}
          fill={AXIS_COLOR[hx]}
          opacity={0.1}
        />
        <rect
          x={PAD}
          y={PAD + INNER / 2}
          width={INNER / 2}
          height={INNER / 2}
          fill="var(--color-paper-2)"
          opacity={0.5}
        />
        <rect
          x={PAD + INNER / 2}
          y={PAD + INNER / 2}
          width={INNER / 2}
          height={INNER / 2}
          fill={AXIS_COLOR[hx]}
          opacity={0.05}
        />
        <rect
          x={PAD}
          y={PAD}
          width={INNER}
          height={INNER}
          rx={14}
          fill="none"
          stroke="var(--color-line)"
        />
        {/* grid */}
        {[-50, 50].map((v) => (
          <g key={v} stroke="var(--color-line)" strokeDasharray="2 5">
            <line x1={px(v)} y1={PAD} x2={px(v)} y2={PAD + INNER} />
            <line x1={PAD} y1={py(v)} x2={PAD + INNER} y2={py(v)} />
          </g>
        ))}
        <line
          x1={px(0)}
          y1={PAD}
          x2={px(0)}
          y2={PAD + INNER}
          stroke="var(--color-ink)"
          strokeOpacity={0.35}
        />
        <line
          x1={PAD}
          y1={py(0)}
          x2={PAD + INNER}
          y2={py(0)}
          stroke="var(--color-ink)"
          strokeOpacity={0.35}
        />

        {/* pole labels */}
        <g fontSize={12} fill="var(--color-muted)" fontFamily="var(--font-sans)">
          <text x={PAD} y={SIZE - 10}>
            ← {t.poles[hx][0]}
          </text>
          <text x={SIZE - PAD} y={SIZE - 10} textAnchor="end">
            {t.poles[hx][1]} →
          </text>
          <text x={14} y={SIZE / 2} transform={`rotate(-90 14 ${SIZE / 2})`} textAnchor="middle">
            {t.poles[hy][0]} ← · → {t.poles[hy][1]}
          </text>
        </g>

        {dots}

        {PROFILES.filter((p) => families || p.id === highlight).map((p) => {
          const x = px(p[hx]);
          const y = py(p[hy]);
          const on = highlight === p.id;
          return (
            <g key={p.id} opacity={on ? 1 : 0.8}>
              <rect
                x={x - 4.5}
                y={y - 4.5}
                width={9}
                height={9}
                transform={`rotate(45 ${x} ${y})`}
                fill={on ? "var(--color-ink)" : "var(--color-card)"}
                stroke="var(--color-ink)"
                strokeWidth={1.2}
              />
              <text
                x={x + (x > SIZE - 110 ? -8 : 8)}
                y={y + 4}
                textAnchor={x > SIZE - 110 ? "end" : "start"}
                fontSize={10.5}
                fill="var(--color-ink)"
                fontWeight={on ? 600 : 400}
                paintOrder="stroke"
                stroke="var(--color-card)"
                strokeWidth={3}
              >
                {p.short[lang]}
              </text>
            </g>
          );
        })}

        {mean ? (
          <g stroke="var(--color-accent)" strokeWidth={2} strokeLinecap="round">
            <line
              x1={px(mean[hx]) - 6}
              y1={py(mean[hy]) - 6}
              x2={px(mean[hx]) + 6}
              y2={py(mean[hy]) + 6}
            />
            <line
              x1={px(mean[hx]) - 6}
              y1={py(mean[hy]) + 6}
              x2={px(mean[hx]) + 6}
              y2={py(mean[hy]) - 6}
            />
            <title>{t.meanPoint}</title>
          </g>
        ) : null}

        {you ? (
          <g>
            <circle cx={px(you[hx])} cy={py(you[hy])} r={26} fill={`url(#glow-${plane})`} />
            <circle
              cx={px(you[hx])}
              cy={py(you[hy])}
              r={11}
              fill="none"
              stroke="var(--color-accent-2)"
              strokeWidth={1.5}
              className="origin-center"
            >
              <animate attributeName="r" values="9;15;9" dur="2.6s" repeatCount="indefinite" />
              <animate
                attributeName="opacity"
                values="0.9;0.2;0.9"
                dur="2.6s"
                repeatCount="indefinite"
              />
            </circle>
            <circle
              cx={px(you[hx])}
              cy={py(you[hy])}
              r={6.5}
              fill="var(--color-accent-2)"
              stroke="var(--color-card)"
              strokeWidth={2}
            />
            <text
              x={px(you[hx])}
              y={py(you[hy]) + (you[hy] > 70 ? 26 : -16)}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              fill="var(--color-ink)"
              paintOrder="stroke"
              stroke="var(--color-card)"
              strokeWidth={3.5}
            >
              {t.you} · {you[hx] > 0 ? "+" : ""}
              {you[hx]} / {you[hy] > 0 ? "+" : ""}
              {you[hy]}
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}
