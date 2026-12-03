import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { AXIS_COLOR, QUESTIONS, profileById, type Axis } from "@/lib/compass/bank";
import { getHomeData } from "@/lib/compass/fns";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";
import { MeridianGlobe } from "@/components/meridian-globe";
import { Pending, Shell } from "@/components/shell";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  component: Home,
});

function Home() {
  const data = Route.useLoaderData();
  const { lang, setLang, ready } = useLang();
  const t = copy(lang);
  const [draft, setDraft] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (localStorage.getItem("meridiano-lang")) return;
    setLang(data.settings.defaultLang);
  }, [ready, data.settings.defaultLang, setLang]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("meridiano-draft");
      const parsed = raw ? (JSON.parse(raw) as { answers?: Record<string, number> }) : null;
      setDraft(Object.keys(parsed?.answers ?? {}).length > 0);
    } catch {
      setDraft(false);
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
      <section className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="animate-rise">
          <p className="kicker">{t.kicker}</p>
          <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] text-ink sm:text-6xl">
            {t.brandLine}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">{welcome}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/quiz" className="btn btn-primary !px-6">
              {draft ? t.resume : t.start}
              <ArrowRight className="size-4" />
            </Link>
            {data.settings.statsPublic ? (
              <Link to="/stats" className="btn btn-ghost">
                <BarChart3 className="size-4" />
                {t.statsCta}
              </Link>
            ) : null}
          </div>
          <p className="mt-5 text-sm text-muted">{t.heroMeta}</p>
        </div>
        <div className="relative mx-auto w-full max-w-sm animate-fade lg:max-w-md">
          <MeridianGlobe className="w-full drop-shadow-[0_30px_40px_rgb(0_0_0/0.12)]" />
        </div>
      </section>

      {data.stats && data.stats.total > 0 ? (
        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-4">
          <Stat label={t.kpiTotal} value={String(data.stats.total)} />
          <Stat
            label={t.kpiAvg}
            value={data.stats.avgRating == null ? "—" : `${data.stats.avgRating}/5`}
          />
          <Stat label={t.kpiPeople} value={String(data.stats.visitors)} />
          <Stat label={t.families} value={topName ?? "—"} small />
        </dl>
      ) : null}

      <section className="mt-20">
        <h2 className="font-display text-3xl">{t.axesTitle}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {axes.map((axis, i) => (
            <li
              key={axis.id}
              className="panel relative animate-rise overflow-hidden"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span
                className="absolute inset-y-0 left-0 w-1.5"
                style={{ background: AXIS_COLOR[axis.id] }}
              />
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl">{axis.title}</h3>
                <span className="text-sm text-muted">
                  {t.poles[axis.id][0]} ↔ {t.poles[axis.id][1]}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">{axis.text}</p>
              <div className="mt-4 h-1.5 rounded-full bg-paper-2">
                <div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${AXIS_COLOR[axis.id]}, transparent)`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="metodo" className="mt-20 scroll-mt-24">
        <h2 className="font-display text-3xl">{t.methodTitle}</h2>
        <p className="mt-4 max-w-3xl text-muted">{t.methodBody}</p>
        <details className="panel mt-6">
          <summary className="min-h-11 cursor-pointer font-medium">
            {t.methodWeights} · {QUESTIONS.length}
          </summary>
          <p className="mt-3 text-sm text-muted">{t.weightNote}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-2 pr-3 font-medium">#</th>
                  <th className="py-2 pr-3 font-medium">
                    {lang === "it" ? "Affermazione" : "Statement"}
                  </th>
                  {(["e", "a", "c", "s"] as Axis[]).map((a) => (
                    <th key={a} className="py-2 pr-2 font-medium" style={{ color: AXIS_COLOR[a] }}>
                      {a.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {QUESTIONS.map((q) => (
                  <tr key={q.id} className="border-t border-line align-top">
                    <td className="py-2 pr-3 tabular-nums text-muted">{q.id}</td>
                    <td className="py-2 pr-3">{lang === "en" ? q.en : q.it}</td>
                    {(["e", "a", "c", "s"] as Axis[]).map((a) => (
                      <td
                        key={a}
                        className="py-2 pr-2 tabular-nums"
                        style={{ color: q.w[a] === 0 ? undefined : AXIS_COLOR[a] }}
                      >
                        {signed(q.w[a])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </Shell>
  );
}

function signed(n: number) {
  if (n === 0) return "·";
  return n > 0 ? `+${n}` : String(n);
}

function Stat({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-card px-5 py-5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 font-display tabular-nums ${small ? "text-xl" : "text-3xl"}`}>
        {value}
      </dd>
    </div>
  );
}
