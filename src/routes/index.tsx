import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass, Map as MapIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { AXIS_COLOR, POLES, PROFILES, profileById, type Axis } from "@/lib/compass/bank";
import { getHomeData } from "@/lib/compass/fns";
import { copy } from "@/lib/compass/i18n";
import { readLast, type LastVerdict } from "@/lib/compass/last";
import { useLang } from "@/lib/compass/lang";
import { CompassPlane } from "@/components/compass-plane";
import { MeridianGlobe } from "@/components/meridian-globe";
import { Corners, Plate, Rule, roman } from "@/components/ornaments";
import { Pending, Shell } from "@/components/shell";
import { BEARING } from "@/components/wind-rose";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  component: Home,
});

type Draft = { mode: "rapido" | "completo"; n: number } | null;

function Home() {
  const data = Route.useLoaderData();
  const { lang } = useLang();
  const t = copy(lang);
  const [draft, setDraft] = useState<Draft>(null);
  const [last, setLast] = useState<LastVerdict | null>(null);
  useEffect(() => setLast(readLast()), []);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("meridiano-draft");
      const parsed = raw
        ? (JSON.parse(raw) as { answers?: Record<string, number>; mode?: string })
        : null;
      const n = Object.keys(parsed?.answers ?? {}).length;
      setDraft(n > 0 ? { mode: parsed?.mode === "rapido" ? "rapido" : "completo", n } : null);
    } catch {
      setDraft(null);
    }
  }, []);

  const welcome = lang === "en" ? data.settings.welcomeEn : data.settings.welcomeIt;
  const top = data.stats?.families[0];
  const topName = top ? profileById(top.id)?.short[lang] : null;
  const axes: { id: Axis; title: string; text: string }[] = [
    { id: "e", title: t.axisE, text: t.axisEText },
    { id: "a", title: t.axisA, text: t.axisAText },
    { id: "c", title: t.axisC, text: t.axisCText },
    { id: "s", title: t.axisS, text: t.axisSText },
  ];

  return (
    <Shell wide>
      <section className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="animate-rise">
          <p className="kicker">{t.heroKicker}</p>
          <h1 className="mt-4 font-display text-[2.9rem] leading-[1.02] text-ink sm:text-[4.1rem]">
            {t.brandLine}
          </h1>
          <p className="mt-6 max-w-xl text-[1.3rem] leading-relaxed text-muted">{welcome}</p>

          {draft ? (
            <Link to="/quiz" search={{ mode: draft.mode }} className="btn btn-primary mt-8 !px-6">
              {t.resume}
              <ArrowRight className="size-4" />
            </Link>
          ) : null}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <RouteCard
              to="rapido"
              title={t.modeQuick}
              meta={t.modeQuickMeta}
              icon={<Compass className="size-5" />}
            />
            <RouteCard
              to="completo"
              title={t.modeFull}
              meta={t.modeFullMeta}
              icon={<MapIcon className="size-5" />}
              strong
            />
          </div>
          <p className="mt-4 text-base text-muted">{t.heroMeta}</p>
          {last ? (
            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 border-l-2 border-accent-2 pl-4">
              <span className="kicker">{t.lastTitle}</span>
              <span className="font-display text-xl">
                {profileById(last.profileId)?.name[lang] ?? ""}
              </span>
              <Link to="/result" search={{ id: last.id }} className="link">
                {t.lastOpen}
              </Link>
            </p>
          ) : null}
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm animate-fade lg:max-w-md">
          <MeridianGlobe className="h-full w-full drop-shadow-[0_30px_40px_rgb(60_40_10/0.18)]" />
        </div>
      </section>

      {data.stats && data.stats.total > 0 ? (
        <dl className="panel mt-16 grid grid-cols-2 gap-6 !py-5 sm:grid-cols-4">
          <Stat label={t.kpiTotal} value={String(data.stats.total)} />
          <Stat
            label={t.kpiAvg}
            value={data.stats.avgRating == null ? "—" : `${data.stats.avgRating}/5`}
          />
          <Stat label={t.kpiPeople} value={String(data.stats.visitors)} />
          <Stat label={t.families} value={topName ?? "—"} small />
        </dl>
      ) : null}

      <Rule className="mt-16" star />

      <section className="mt-12">
        <Plate title={t.homeHow} />
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            [t.homeHow1, t.homeHow1Text],
            [t.homeHow2, t.homeHow2Text],
            [t.homeHow3, t.homeHow3Text],
          ].map(([title, text], i) => (
            <li key={title} className="animate-rise" style={{ animationDelay: `${i * 90}ms` }}>
              <span className="font-display text-5xl leading-none text-accent-2">
                {roman(i + 1)}
              </span>
              <h3 className="mt-2 font-display text-2xl">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <Plate title={t.axesTitle} />
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {axes.map((axis, i) => (
            <li
              key={axis.id}
              className="panel flex animate-rise gap-5"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <AxisBearing axis={axis.id} />
              <div className="min-w-0">
                <h3 className="font-display text-[1.7rem]" style={{ color: AXIS_COLOR[axis.id] }}>
                  {axis.title}
                </h3>
                <p className="sc text-[0.98rem] text-muted">
                  {POLES[axis.id][lang][0]} ↔ {POLES[axis.id][lang][1]}
                </p>
                <p className="mt-2">{axis.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Plate title={t.homeAtlas} />
          <p className="mt-4 text-[1.15rem]">{t.homeAtlasText}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {PROFILES.slice(0, 10).map((p) => (
              <li key={p.id}>
                <Link to="/atlante" hash={p.id} className="chip hover:border-ink">
                  {p.short[lang]}
                </Link>
              </li>
            ))}
            <li className="chip text-muted">+{PROFILES.length - 10}</li>
          </ul>
          <Link to="/atlante" className="btn btn-ghost mt-6">
            {t.homeAtlasCta}
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="panel relative !p-5 sm:!p-7">
          <Corners />
          <CompassPlane you={null} crowd={[]} lang={lang} initialFamilies />
        </div>
      </section>

      <section className="mt-16">
        <div className="panel relative !p-8 text-center sm:!p-10">
          <Corners color="var(--color-accent-2)" />
          <p className="kicker">{t.methodTitle}</p>
          <p className="mx-auto mt-3 max-w-3xl text-[1.15rem]">{t.methodBody}</p>
          <Link to="/metodo" className="link mt-4 inline-block">
            {t.methodPage} →
          </Link>
        </div>
      </section>
    </Shell>
  );
}

function RouteCard({
  to,
  title,
  meta,
  icon,
  strong = false,
}: {
  to: "rapido" | "completo";
  title: string;
  meta: string;
  icon: ReactNode;
  strong?: boolean;
}) {
  return (
    <Link
      to="/quiz"
      search={{ mode: to }}
      className={`group relative flex items-center gap-4 border px-5 py-4 transition-colors ${
        strong
          ? "border-ink bg-ink text-card hover:border-accent-2 hover:bg-accent-2"
          : "border-line bg-card/70 hover:border-ink"
      }`}
    >
      <span
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border ${
          strong ? "border-card/50" : "border-line"
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="sc block text-[1.15rem] leading-tight">{title}</span>
        <span className={`block text-[0.98rem] ${strong ? "text-card/75" : "text-muted"}`}>
          {meta}
        </span>
      </span>
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** A tiny rose showing the two bearings of an axis. */
function AxisBearing({ axis }: { axis: Axis }) {
  const [neg, pos] = BEARING[axis];
  const color = AXIS_COLOR[axis];
  return (
    <svg viewBox="-30 -30 60 60" className="size-16 shrink-0" aria-hidden="true">
      <circle r="27" fill="none" stroke="var(--color-ink)" strokeOpacity={0.4} />
      <circle
        r="22"
        fill="none"
        stroke="var(--color-ink)"
        strokeOpacity={0.15}
        strokeDasharray="1 2"
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
        <line
          key={d}
          x2={0}
          y2={-27}
          stroke="var(--color-ink)"
          strokeOpacity={0.12}
          transform={`rotate(${d})`}
        />
      ))}
      {[neg, pos].map((d, i) => (
        <g key={d} transform={`rotate(${d})`}>
          <path
            d="M0 0 L-5 -5 L0 -25 Z"
            fill={i ? color : "var(--color-card)"}
            stroke="var(--color-ink)"
            strokeWidth={0.6}
          />
          <path
            d="M0 0 L5 -5 L0 -25 Z"
            fill={i ? "var(--color-card)" : color}
            stroke="var(--color-ink)"
            strokeWidth={0.6}
          />
        </g>
      ))}
      <circle r="2.5" fill="var(--color-ink)" />
    </svg>
  );
}

function Stat({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div>
      <dt className="kicker !text-[0.82rem]">{label}</dt>
      <dd className={`mt-1 font-display tabular-nums ${small ? "text-2xl" : "text-4xl"}`}>
        {value}
      </dd>
    </div>
  );
}
