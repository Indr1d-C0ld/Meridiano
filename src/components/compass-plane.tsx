import { useMemo, useState } from "react";
import { POLES, PROFILES, type Axis, type Lang } from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";

export type Point4 = { e: number; a: number; c: number; s: number };

type Plane = "ea" | "cs";

const SIZE = 480;
const PAD = 46;
const INNER = SIZE - PAD * 2;

const px = (v: number) => PAD + ((v + 100) / 200) * INNER;
const py = (v: number) => PAD + ((100 - v) / 200) * INNER;

/** Region names written across each quadrant, like on an old chart. */
const REGIONS: Record<Plane, Record<Lang, [string, string, string, string]>> = {
  // [top-left, top-right, bottom-left, bottom-right]
  ea: {
    it: ["Terre dello Stato", "Marca dell'Ordine", "Comuni liberi", "Mare aperto"],
    en: ["Lands of the State", "March of Order", "Free Communes", "Open Sea"],
  },
  cs: {
    it: [
      "Repubbliche nuove",
      "Patrie antiche",
      "Arcipelago cosmopolita",
      "Concerto delle tradizioni",
    ],
    en: ["New Republics", "Old Homelands", "Cosmopolitan Archipelago", "Concert of Traditions"],
  },
};

type Placed = {
  p: (typeof PROFILES)[number];
  x: number;
  y: number;
  lx: number | null;
  ly: number | null;
  anchor: "start" | "end" | "middle";
};

/**
 * Greedy label placement: try right, left, above, below the marker; skip the
 * label (the marker keeps a tooltip) when every slot collides. The highlighted
 * family is placed first so it always gets a label.
 */
function placeLabels(
  list: (typeof PROFILES)[number][],
  hx: Axis,
  hy: Axis,
  lang: Lang,
  highlight?: string,
): Placed[] {
  const boxes: [number, number, number, number][] = [];
  const hit = (b: [number, number, number, number]) =>
    b[0] < PAD - 4 ||
    b[2] > PAD + INNER + 4 ||
    boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  // markers are obstacles too
  for (const p of list) {
    const x = px(p[hx]);
    const y = py(p[hy]);
    boxes.push([x - 5, y - 5, x + 5, y + 5]);
  }
  const ordered = [...list].sort((a, b) => (a.id === highlight ? -1 : b.id === highlight ? 1 : 0));
  return ordered.map((p) => {
    const x = px(p[hx]);
    const y = py(p[hy]);
    const fs = p.id === highlight ? 14 : 12.5;
    const w = p.short[lang].length * fs * 0.45;
    const h = fs;
    const slots: {
      lx: number;
      ly: number;
      anchor: Placed["anchor"];
      box: [number, number, number, number];
    }[] = [
      { lx: x + 8, ly: y + 4, anchor: "start", box: [x + 7, y - h / 2 - 1, x + 8 + w, y + h / 2] },
      { lx: x - 8, ly: y + 4, anchor: "end", box: [x - 8 - w, y - h / 2 - 1, x - 7, y + h / 2] },
      { lx: x, ly: y - 9, anchor: "middle", box: [x - w / 2, y - 9 - h, x + w / 2, y - 7] },
      { lx: x, ly: y + 17, anchor: "middle", box: [x - w / 2, y + 6, x + w / 2, y + 18] },
    ];
    const free = slots.find((slot) => !hit(slot.box));
    if (!free) return { p, x, y, lx: null, ly: null, anchor: "start" };
    boxes.push(free.box);
    return { p, x, y, lx: free.lx, ly: free.ly, anchor: free.anchor };
  });
}

/**
 * Two planes of the four-axis space drawn as a chart: graduated neatline,
 * graticule, regions; the crowd as stippling, families as towns, the
 * observatory mean as a cross and the visitor as a star.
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
  const regions = REGIONS[plane][lang];

  const dots = useMemo(
    () =>
      crowd.map((p, i) => (
        <circle
          key={i}
          cx={px(p[hx])}
          cy={py(p[hy])}
          r={2.4}
          fill="var(--color-ink)"
          fillOpacity={0.22}
        />
      )),
    [crowd, hx, hy],
  );

  // degree marks on the neatline: alternating filled/empty bars every 10 points
  const bars = Array.from({ length: 20 }, (_, i) => i);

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
        <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-base text-muted">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-accent-2)]"
            checked={families}
            onChange={(e) => setFamilies(e.target.checked)}
          />
          {t.showFamilies}
        </label>
      </div>

      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto mt-4 block w-full max-w-[36rem] select-none"
        role="img"
        aria-label={plane === "ea" ? t.planeEA : t.planeCS}
      >
        <defs>
          <radialGradient id={`glow-${plane}`}>
            <stop offset="0%" stopColor="var(--color-accent-2)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-accent-2)" stopOpacity="0" />
          </radialGradient>
          <pattern
            id={`hatch-${plane}`}
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="7"
              stroke="var(--color-ink)"
              strokeOpacity="0.07"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* sea */}
        <rect
          x={PAD}
          y={PAD}
          width={INNER}
          height={INNER}
          fill="var(--color-card)"
          fillOpacity={0.55}
        />
        <rect x={PAD} y={PAD} width={INNER / 2} height={INNER / 2} fill={`url(#hatch-${plane})`} />
        <rect
          x={PAD + INNER / 2}
          y={PAD + INNER / 2}
          width={INNER / 2}
          height={INNER / 2}
          fill={`url(#hatch-${plane})`}
        />

        {/* graticule */}
        <g stroke="var(--color-ink)">
          {Array.from({ length: 19 }, (_, i) => -90 + i * 10).map((v) => (
            <g
              key={v}
              strokeOpacity={v % 50 === 0 ? 0.22 : 0.07}
              strokeDasharray={v % 50 === 0 ? "3 4" : undefined}
            >
              <line x1={px(v)} y1={PAD} x2={px(v)} y2={PAD + INNER} />
              <line x1={PAD} y1={py(v)} x2={PAD + INNER} y2={py(v)} />
            </g>
          ))}
          <line x1={px(0)} y1={PAD} x2={px(0)} y2={PAD + INNER} strokeOpacity={0.55} />
          <line x1={PAD} y1={py(0)} x2={PAD + INNER} y2={py(0)} strokeOpacity={0.55} />
        </g>

        {/* regions */}
        <g
          fontFamily="var(--font-display)"
          fontStyle="italic"
          fontSize={15}
          fill="var(--color-ink)"
          fillOpacity={0.36}
          textAnchor="middle"
        >
          <text x={PAD + INNER / 4} y={PAD + 30}>
            {regions[0]}
          </text>
          <text x={PAD + (3 * INNER) / 4} y={PAD + 30}>
            {regions[1]}
          </text>
          <text x={PAD + INNER / 4} y={PAD + INNER - 18}>
            {regions[2]}
          </text>
          <text x={PAD + (3 * INNER) / 4} y={PAD + INNER - 18}>
            {regions[3]}
          </text>
        </g>

        {/* neatline: double frame + graduated bars */}
        <g fill="none" stroke="var(--color-ink)">
          <rect x={PAD} y={PAD} width={INNER} height={INNER} strokeWidth={1} />
          <rect x={PAD - 8} y={PAD - 8} width={INNER + 16} height={INNER + 16} strokeWidth={1.4} />
        </g>
        <g fill="var(--color-ink)">
          {bars
            .filter((i) => i % 2 === 0)
            .map((i) => {
              const a = PAD + (i * INNER) / 20;
              const w = INNER / 20;
              return (
                <g key={i}>
                  <rect x={a} y={PAD - 8} width={w} height={8} />
                  <rect x={a} y={PAD + INNER} width={w} height={8} />
                  <rect x={PAD - 8} y={a} width={8} height={w} />
                  <rect x={PAD + INNER} y={a} width={8} height={w} />
                </g>
              );
            })}
        </g>

        {/* pole labels outside the frame */}
        <g fontFamily="var(--font-sc)" fontSize={14} fill="var(--color-ink)">
          <text x={PAD - 6} y={SIZE - 14}>
            ← {POLES[hx][lang][0]}
          </text>
          <text x={SIZE - PAD + 6} y={SIZE - 14} textAnchor="end">
            {POLES[hx][lang][1]} →
          </text>
          <text x={SIZE / 2} y={24} textAnchor="middle">
            ↑ {POLES[hy][lang][1]}
          </text>
          <text x={SIZE / 2} y={SIZE - 14} textAnchor="middle" fill="var(--color-muted)">
            ↓ {POLES[hy][lang][0]}
          </text>
        </g>

        {dots}

        {placeLabels(
          PROFILES.filter((p) => families || p.id === highlight),
          hx,
          hy,
          lang,
          highlight,
        ).map(({ p, x, y, lx, ly, anchor }) => {
          const on = highlight === p.id;
          return (
            <g key={p.id}>
              <title>{p.name[lang]}</title>
              <circle
                cx={x}
                cy={y}
                r={on ? 5.5 : 4}
                fill="var(--color-card)"
                stroke="var(--color-ink)"
                strokeWidth={1.1}
              />
              <circle
                cx={x}
                cy={y}
                r={on ? 2.2 : 1.5}
                fill={on ? "var(--color-accent-2)" : "var(--color-ink)"}
              />
              {lx != null && ly != null ? (
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fontFamily="var(--font-display)"
                  fontStyle="italic"
                  fontSize={on ? 14 : 12.5}
                  fill="var(--color-ink)"
                  paintOrder="stroke"
                  stroke="var(--color-card)"
                  strokeWidth={3.5}
                  strokeLinejoin="round"
                >
                  {p.short[lang]}
                </text>
              ) : null}
            </g>
          );
        })}

        {mean ? (
          <g stroke="var(--color-accent)" strokeWidth={2.2} strokeLinecap="round">
            <circle
              cx={px(mean[hx])}
              cy={py(mean[hy])}
              r={9}
              fill="none"
              strokeWidth={1}
              strokeDasharray="2 2"
            />
            <line x1={px(mean[hx]) - 6} y1={py(mean[hy])} x2={px(mean[hx]) + 6} y2={py(mean[hy])} />
            <line x1={px(mean[hx])} y1={py(mean[hy]) - 6} x2={px(mean[hx])} y2={py(mean[hy]) + 6} />
            <title>{t.meanPoint}</title>
          </g>
        ) : null}

        {you ? (
          <g transform={`translate(${px(you[hx])} ${py(you[hy])})`}>
            <circle r={30} fill={`url(#glow-${plane})`} />
            <circle r={12} fill="none" stroke="var(--color-accent-2)" strokeWidth={1.2}>
              <animate attributeName="r" values="10;18;10" dur="3s" repeatCount="indefinite" />
              <animate
                attributeName="opacity"
                values="0.9;0.15;0.9"
                dur="3s"
                repeatCount="indefinite"
              />
            </circle>
            <path
              d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
              fill="var(--color-accent-2)"
              stroke="var(--color-card)"
              strokeWidth={1.2}
            />
            <text
              y={you[hy] > 70 ? 32 : -20}
              textAnchor="middle"
              fontFamily="var(--font-sc)"
              fontSize={14}
              fill="var(--color-ink)"
              paintOrder="stroke"
              stroke="var(--color-card)"
              strokeWidth={4}
              strokeLinejoin="round"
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
