import { AXES, AXIS_COLOR, POLES, type Axis, type Lang, type Scores } from "@/lib/compass/bank";

/**
 * The political wind rose: the four axes become eight winds. Each axis grows a
 * petal toward the pole you lean to, as long as the lean is strong; the other
 * pole keeps a stub. North is Order, east Markets, north-east Nation,
 * north-west Tradition (and their opposites across the rose).
 */
export const BEARING: Record<Axis, [number, number]> = {
  // [negative pole, positive pole] in degrees clockwise from north
  a: [180, 0],
  e: [270, 90],
  s: [225, 45],
  c: [135, 315],
};

const R = 118;
const STUB = 20;

/** Rounded so server and browser render identical numbers (no hydration drift). */
const r2 = (n: number) => Math.round(n * 100) / 100;

function polar(deg: number, r: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [r2(Math.sin(rad) * r), r2(-Math.cos(rad) * r)];
}

function Petal({
  deg,
  len,
  color,
  delay,
  animate,
}: {
  deg: number;
  len: number;
  color: string;
  delay: number;
  animate: boolean;
}) {
  const w = r2(Math.max(8, Math.min(21, len * 0.2)));
  return (
    <g transform={`rotate(${deg})`}>
      <g
        className={animate ? "animate-grow" : undefined}
        style={animate ? { animationDelay: `${delay}ms` } : undefined}
      >
        <path
          d={`M0 0 L${-w} ${-w * 1.05} L0 ${-len} Z`}
          fill={color}
          stroke="var(--color-ink)"
          strokeWidth={0.7}
        />
        <path
          d={`M0 0 L${w} ${-w * 1.05} L0 ${-len} Z`}
          fill="var(--color-card)"
          stroke="var(--color-ink)"
          strokeWidth={0.7}
        />
        <path d={`M0 0 L0 ${-len}`} stroke="var(--color-ink)" strokeWidth={0.5} />
      </g>
    </g>
  );
}

export function WindRose({
  scores,
  lang,
  labels = true,
  ghost,
  className = "",
  animate = true,
}: {
  scores: Scores;
  lang: Lang;
  labels?: boolean;
  /** an outline for comparison, e.g. the observatory mean */
  ghost?: Scores | null;
  className?: string;
  animate?: boolean;
}) {
  const reach = (v: number) => r2(STUB + (Math.abs(v) / 100) * (R - STUB));
  const petals = AXES.flatMap((axis, i) => {
    const v = scores[axis];
    const [negDeg, posDeg] = BEARING[axis];
    const toward = v >= 0 ? posDeg : negDeg;
    const away = v >= 0 ? negDeg : posDeg;
    return [
      { key: `${axis}-a`, deg: away, len: STUB, color: AXIS_COLOR[axis], delay: 0 },
      {
        key: `${axis}-t`,
        deg: toward,
        len: reach(v),
        color: AXIS_COLOR[axis],
        delay: 120 + i * 110,
      },
    ];
  }).sort((x, y) => x.len - y.len);

  const ghostPoints = ghost
    ? AXES.flatMap((axis) => {
        const v = ghost[axis];
        const [negDeg, posDeg] = BEARING[axis];
        return [
          { deg: posDeg, r: v > 0 ? reach(v) : STUB },
          { deg: negDeg, r: v < 0 ? reach(v) : STUB },
        ];
      })
        .sort((x, y) => x.deg - y.deg)
        .map(({ deg, r }) =>
          polar(deg, r)
            .map((n) => n.toFixed(1))
            .join(","),
        )
        .join(" ")
    : null;

  const pad = labels ? 86 : 8;
  const box = R + pad;

  return (
    <svg
      viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`}
      className={className}
      role="img"
      aria-label={AXES.map(
        (a) => `${POLES[a][lang][scores[a] >= 0 ? 1 : 0]} ${Math.abs(scores[a])}`,
      ).join(", ")}
    >
      {/* rings and rhumbs */}
      <g fill="none" stroke="var(--color-ink)">
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <circle
            key={k}
            r={STUB + k * (R - STUB)}
            strokeOpacity={k === 1 ? 0.55 : 0.18}
            strokeDasharray={k === 1 ? undefined : "1.5 3"}
          />
        ))}
        <circle r={R + 6} strokeOpacity={0.4} strokeWidth={0.6} />
        {Array.from({ length: 16 }, (_, i) => {
          const [x, y] = polar(i * 22.5, R + 6);
          return <line key={i} x1={0} y1={0} x2={x} y2={y} strokeOpacity={i % 2 ? 0.07 : 0.16} />;
        })}
        {Array.from({ length: 72 }, (_, i) => {
          const [x1, y1] = polar(i * 5, R + 6);
          const [x2, y2] = polar(i * 5, R + (i % 9 === 0 ? 14 : 10));
          return (
            <line
              key={`t${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeOpacity={0.45}
              strokeWidth={0.6}
            />
          );
        })}
      </g>

      {ghostPoints ? (
        <polygon
          points={ghostPoints}
          fill="var(--color-accent)"
          fillOpacity={0.08}
          stroke="var(--color-accent)"
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
      ) : null}

      {petals.map((p) => (
        <Petal
          key={p.key}
          deg={p.deg}
          len={p.len}
          color={p.color}
          delay={p.delay}
          animate={animate}
        />
      ))}
      <circle r={6} fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth={0.8} />
      <circle r={2.2} fill="var(--color-accent-2)" />

      {labels
        ? AXES.flatMap((axis) =>
            ([0, 1] as const).map((side) => {
              const deg = BEARING[axis][side];
              const rad = (deg * Math.PI) / 180;
              const [x, y] = polar(deg, R + 30 + 16 * Math.abs(Math.sin(rad)));
              const on = side === 1 ? scores[axis] > 0 : scores[axis] < 0;
              return (
                <text
                  key={`${axis}${side}`}
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontFamily="var(--font-sc)"
                  fontSize={15}
                  fill={on ? AXIS_COLOR[axis] : "var(--color-muted)"}
                  fontWeight={on ? 700 : 400}
                >
                  {POLES[axis][lang][side]}
                </text>
              );
            }),
          )
        : null}
    </svg>
  );
}
