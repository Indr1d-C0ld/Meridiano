import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Lang } from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";

const tick = { fill: "var(--color-muted)", fontSize: 13, fontFamily: "var(--font-sans)" };
const tooltip = {
  background: "var(--color-card)",
  border: "1px solid var(--color-ink)",
  borderRadius: 2,
  fontFamily: "var(--font-sans)",
};

export function FamilyBars({ rows }: { rows: { name: string; n: number }[] }) {
  return (
    <div className="h-[30rem]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
          <XAxis type="number" allowDecimals={false} tick={tick} stroke="var(--color-line)" />
          <YAxis
            type="category"
            dataKey="name"
            interval={0}
            width={140}
            tick={{ fill: "var(--color-ink)", fontSize: 13, fontFamily: "var(--font-sans)" }}
            stroke="var(--color-line)"
          />
          <Tooltip contentStyle={tooltip} />
          <Bar
            dataKey="n"
            fill="var(--color-accent)"
            stroke="var(--color-ink)"
            strokeWidth={0.6}
            barSize={12}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VisitArea({
  rows,
  lang,
}: {
  rows: { day: string; visits: number; people: number }[];
  lang: Lang;
}) {
  const t = copy(lang);
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey="day" tick={tick} stroke="var(--color-line)" minTickGap={24} />
          <YAxis allowDecimals={false} tick={tick} stroke="var(--color-line)" width={32} />
          <Tooltip contentStyle={tooltip} />
          <Area
            type="monotone"
            dataKey="visits"
            name={t.visits}
            stroke="var(--color-ink)"
            fill="var(--color-ink)"
            fillOpacity={0.12}
          />
          <Area
            type="monotone"
            dataKey="people"
            name={t.people}
            stroke="var(--color-accent)"
            fill="var(--color-accent)"
            fillOpacity={0.16}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RatingBars({ rows }: { rows: { rating: string; n: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey="rating" tick={tick} stroke="var(--color-line)" />
          <YAxis allowDecimals={false} tick={tick} stroke="var(--color-line)" width={32} />
          <Tooltip contentStyle={tooltip} />
          <Bar
            dataKey="n"
            fill="var(--color-accent-2)"
            stroke="var(--color-ink)"
            strokeWidth={0.6}
            barSize={26}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
