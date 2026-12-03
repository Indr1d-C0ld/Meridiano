import { AXIS_COLOR, type AxisReading } from "@/lib/compass/bank";

export function AxisBars({ readings }: { readings: AxisReading[] }) {
  return (
    <ul className="flex flex-col gap-7">
      {readings.map((reading, i) => {
        const color = AXIS_COLOR[reading.axis];
        const width = Math.abs(reading.value) / 2;
        const left = reading.value < 0 ? 50 - width : 50;
        const pos = 50 + reading.value / 2;
        return (
          <li key={reading.axis} className="animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full" style={{ background: color }} />
                {reading.label}
              </span>
              <span className="font-display text-xl tabular-nums" style={{ color }}>
                {reading.value > 0 ? `+${reading.value}` : reading.value}
              </span>
            </div>
            <div className="relative h-3 rounded-full bg-paper-2">
              {[25, 75].map((tick) => (
                <span
                  key={tick}
                  className="absolute top-1 h-1 w-px bg-line"
                  style={{ left: `${tick}%` }}
                />
              ))}
              <span className="absolute -top-1 left-1/2 h-5 w-px bg-ink/40" />
              <span
                className="absolute top-0 h-full rounded-full opacity-80"
                style={{ left: `${left}%`, width: `${width}%`, background: color }}
              />
              <span
                className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card shadow"
                style={{ left: `${pos}%`, background: color }}
              />
            </div>
            <div className="mt-2 flex justify-between gap-4 text-xs text-muted">
              <span>{reading.neg}</span>
              <span className="text-right">{reading.pos}</span>
            </div>
            <p className="mt-1.5 text-sm text-muted">{reading.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function Meters({ items }: { items: { label: string; value: number; hint?: string }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3">
      {items.map((item) => {
        const r = 26;
        const len = 2 * Math.PI * r;
        return (
          <li key={item.label} className="flex flex-col items-center text-center">
            <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90">
              <circle
                cx="32"
                cy="32"
                r={r}
                fill="none"
                stroke="var(--color-paper-2)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r={r}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${(len * item.value) / 100} ${len}`}
              />
              <text
                x="32"
                y="37"
                textAnchor="middle"
                transform="rotate(90 32 32)"
                fontSize="15"
                fontWeight="600"
                fill="var(--color-ink)"
              >
                {item.value}
              </text>
            </svg>
            <span className="mt-1.5 max-w-[7rem] text-xs leading-snug text-muted" title={item.hint}>
              {item.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
