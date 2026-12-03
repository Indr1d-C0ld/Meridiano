import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Lang } from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";

const tick = { fill: "var(--color-muted)", fontSize: 12 };

export function RadarAxes({
  scores,
  lang,
}: {
  scores: { e: number; a: number; c: number; s: number };
  lang: Lang;
}) {
  const labels =
    lang === "it"
      ? ["Mercato", "Ordine", "Tradizione", "Sovranità"]
      : ["Markets", "Order", "Tradition", "Sovereignty"];
  const data = [
    { axis: labels[0], v: (scores.e + 100) / 2 },
    { axis: labels[1], v: (scores.a + 100) / 2 },
    { axis: labels[2], v: (scores.c + 100) / 2 },
    { axis: labels[3], v: (scores.s + 100) / 2 },
  ];
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="var(--color-line)" />
          <PolarAngleAxis dataKey="axis" tick={tick} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            dataKey="v"
            stroke="var(--color-accent-2)"
            strokeWidth={2}
            fill="var(--color-accent-2)"
            fillOpacity={0.22}
            dot={{ r: 3, fill: "var(--color-accent-2)" }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FamilyBars({ rows }: { rows: { name: string; n: number }[] }) {
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
          <XAxis type="number" allowDecimals={false} tick={tick} stroke="var(--color-line)" />
          <YAxis
            type="category"
            dataKey="name"
            width={128}
            tick={{ fill: "var(--color-ink)", fontSize: 12 }}
            stroke="var(--color-line)"
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-line)",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="n" fill="var(--color-accent)" radius={[0, 6, 6, 0]} barSize={14} />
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
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis dataKey="day" tick={tick} stroke="var(--color-line)" minTickGap={24} />
          <YAxis allowDecimals={false} tick={tick} stroke="var(--color-line)" width={32} />
          <Tooltip
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-line)",
              borderRadius: 12,
            }}
          />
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
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis dataKey="rating" tick={tick} stroke="var(--color-line)" />
          <YAxis allowDecimals={false} tick={tick} stroke="var(--color-line)" width={32} />
          <Tooltip
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-line)",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="n" fill="var(--color-accent)" radius={[4, 4, 0, 0]} barSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
