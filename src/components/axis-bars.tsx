import { AXIS_COLOR, type AxisReading } from "@/lib/compass/bank";

/**
 * Each axis as a map scale: an alternating ink/paper bar from −100 to +100,
 * the stretch from the centre to you washed in the axis colour, and a needle.
 * An optional crowd percentile is drawn as a small open triangle.
 */
export function AxisBars({
  readings,
  meanByAxis,
}: {
  readings: AxisReading[];
  meanByAxis?: Partial<Record<AxisReading["axis"], number>>;
}) {
  return (
    <ul className="flex flex-col gap-8">
      {readings.map((reading, i) => {
        const color = AXIS_COLOR[reading.axis];
        const pos = 50 + reading.value / 2;
        const left = Math.min(50, pos);
        const width = Math.abs(reading.value) / 2;
        const mean = meanByAxis?.[reading.axis];
        return (
          <li key={reading.axis} className="animate-rise" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <span className="font-display text-[1.45rem] leading-none" style={{ color }}>
                {reading.label}
              </span>
              <span className="font-display text-2xl tabular-nums" style={{ color }}>
                {reading.value > 0 ? `+${reading.value}` : reading.value}
              </span>
            </div>
            <div className="relative h-7">
              {/* scale bar */}
              <div className="absolute inset-x-0 top-2.5 flex h-2 border border-ink">
                {Array.from({ length: 10 }, (_, k) => (
                  <span
                    key={k}
                    className="h-full flex-1"
                    style={{
                      background: k % 2 === 0 ? "var(--color-ink)" : "transparent",
                      opacity: 0.85,
                    }}
                  />
                ))}
              </div>
              <span
                className="absolute top-1 h-5 transition-[left,width] duration-700"
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  background: `color-mix(in oklab, ${color} 55%, transparent)`,
                }}
              />
              <span className="absolute -top-0.5 left-1/2 h-8 w-px bg-ink" />
              {mean != null ? (
                <span
                  className="absolute top-[1.45rem] -translate-x-1/2 text-accent"
                  style={{ left: `${50 + mean / 2}%` }}
                  title="media"
                >
                  <svg viewBox="0 0 10 8" className="h-2 w-2.5">
                    <path
                      d="M5 0 L10 8 L0 8 Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.4}
                    />
                  </svg>
                </span>
              ) : null}
              {/* needle */}
              <span
                className="absolute -top-1 -translate-x-1/2 transition-[left] duration-700"
                style={{ left: `${pos}%` }}
              >
                <svg viewBox="-8 -2 16 34" className="h-9 w-4">
                  <path
                    d="M0 30 L-6 4 L0 -1 L6 4 Z"
                    fill={color}
                    stroke="var(--color-card)"
                    strokeWidth={1.5}
                  />
                </svg>
              </span>
            </div>
            <div className="mt-1.5 flex justify-between gap-4 text-[0.95rem] italic text-muted">
              <span>{reading.neg}</span>
              <span className="text-right">{reading.pos}</span>
            </div>
            <p className="mt-1 text-base">{reading.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Semicircular instrument dials (confidence, intensity, coherence). */
export function Meters({ items }: { items: { label: string; value: number; hint?: string }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3">
      {items.map((item) => {
        const angle = -90 + (item.value / 100) * 180;
        return (
          <li key={item.label} className="flex flex-col items-center text-center" title={item.hint}>
            <svg viewBox="-50 -48 100 70" className="w-24">
              <path
                d="M-40 0 A40 40 0 0 1 40 0"
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth={1}
              />
              <path
                d="M-33 0 A33 33 0 0 1 33 0"
                fill="none"
                stroke="var(--color-line)"
                strokeWidth={6}
              />
              <path
                d="M-33 0 A33 33 0 0 1 33 0"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={6}
                pathLength={100}
                strokeDasharray={`${item.value} 100`}
              />
              {Array.from({ length: 11 }, (_, k) => (
                <line
                  key={k}
                  x1={0}
                  y1={-40}
                  x2={0}
                  y2={k % 5 === 0 ? -45 : -43}
                  stroke="var(--color-ink)"
                  strokeWidth={0.8}
                  transform={`rotate(${-90 + k * 18})`}
                />
              ))}
              <g transform={`rotate(${angle})`}>
                <path d="M0 -36 L2.4 0 L-2.4 0 Z" fill="var(--color-accent-2)" />
              </g>
              <circle r={3.4} fill="var(--color-ink)" />
              <text
                y={19}
                textAnchor="middle"
                fontFamily="var(--font-display)"
                fontSize={15}
                fill="var(--color-ink)"
                style={{ fontVariantNumeric: "lining-nums" }}
              >
                {item.value}
              </text>
            </svg>
            <span className="mt-1 max-w-[8rem] text-[0.92rem] leading-snug text-muted">
              {item.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
