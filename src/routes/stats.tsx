import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { FamilySlot, RatingSlot, VisitSlot } from "@/components/charts";
import { CompassPlane } from "@/components/compass-plane";
import { Corners, Plate, Rule } from "@/components/ornaments";
import { Shell, Pending } from "@/components/shell";
import { WindRose } from "@/components/wind-rose";
import { AXES, AXIS_COLOR, META, profileById, signed, type Lang } from "@/lib/compass/bank";
import { getHomeData } from "@/lib/compass/fns";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";
import { pageMeta } from "@/lib/site";
import { divisiveness, type Distribution } from "@/lib/compass/reading";

export const Route = createFileRoute("/stats")({
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  head: ({ match }) => ({
    meta: pageMeta({
      title: `Meridiano · ${copy(match.context.lang).navStats}`,
      path: "stats",
    }),
  }),
  component: StatsPage,
});

function StatsPage() {
  const data = Route.useLoaderData();
  const { lang } = useLang();
  const t = copy(lang);
  const stats = data.stats;

  if (!data.settings.statsPublic || !stats) {
    return (
      <Shell>
        <h1 className="font-display text-5xl">{t.statsTitle}</h1>
        <p className="mt-4 text-muted">{t.statsLocked}</p>
      </Shell>
    );
  }

  const families = stats.families.map((row) => ({
    name: profileById(row.id)?.short[lang] ?? row.id,
    n: row.n,
  }));
  const ratings = [1, 2, 3, 4, 5].map((rating) => ({
    rating: String(rating),
    n: stats.ratings.find((row) => row.rating === rating)?.n ?? 0,
  }));

  return (
    <Shell wide>
      <p className="kicker">{t.kicker}</p>
      <h1 className="mt-3 font-display text-[3rem] leading-none sm:text-[4rem]">{t.statsTitle}</h1>
      {stats.total === 0 ? <p className="mt-4 max-w-xl text-muted">{t.statsEmpty}</p> : null}

      <dl className="panel mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        <Cell label={t.kpiTotal} value={String(stats.total)} />
        <Cell label={t.kpiPeople} value={String(stats.visitors)} />
        <Cell label={t.kpiRated} value={String(stats.rated)} />
        <Cell label={t.kpiAvg} value={stats.avgRating == null ? "—" : String(stats.avgRating)} />
        <Cell label={t.kpiConf} value={String(stats.avgConfidence)} />
        <Cell label={t.kpiCautious} value={`${stats.cautiousShare}%`} />
      </dl>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="panel">
          <h2 className="font-display text-3xl">{t.compassTitle}</h2>
          <p className="mt-1 text-base text-muted">{t.compassHelp}</p>
          <div className="mt-4">
            <CompassPlane
              you={null}
              crowd={stats.points}
              lang={lang}
              mean={stats.total > 0 ? stats.means : null}
            />
          </div>
        </div>
        <div className="panel relative">
          <Corners size={24} />
          <h2 className="font-display text-3xl">{t.means}</h2>
          <WindRose
            scores={stats.means}
            lang={lang}
            className="mx-auto mt-2 w-full max-w-[22rem]"
          />
          <ul className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
            {AXES.map((a) => (
              <li key={a} className="flex items-baseline justify-between border-b border-line pb-1">
                <span className="sc" style={{ color: AXIS_COLOR[a] }}>
                  {META[a][lang]}
                </span>
                <span className="font-display text-xl">{signed(stats.means[a])}</span>
              </li>
            ))}
          </ul>
          {stats.modes.length > 0 ? (
            <div className="mt-5">
              <p className="kicker">{t.modesTitle}</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {stats.modes.map((m) => (
                  <li key={m.mode} className="chip tabular-nums">
                    {t.modeName[m.mode] ?? m.mode} · {m.n}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <Splits dist={stats.dist} lang={lang} />

      <Rule className="mt-14" star />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="font-display text-3xl">{t.families}</h2>
          {families.length === 0 ? (
            <p className="mt-4 text-muted">{t.statsEmpty}</p>
          ) : (
            <FamilySlot rows={families} />
          )}
        </section>
        <section className="panel">
          <h2 className="font-display text-3xl">{t.ratings}</h2>
          <RatingSlot rows={ratings} />
          {stats.byProfileRating.length > 0 ? (
            <>
              <h3 className="mt-6 font-display text-2xl">{t.realismByFamily}</h3>
              <p className="mt-1 text-sm text-muted">{t.realismNote}</p>
              <ul className="mt-2 divide-y divide-line">
                {stats.byProfileRating.map((row) => (
                  <li key={row.id} className="flex items-baseline justify-between gap-4 py-2">
                    <span>{profileById(row.id)?.name[lang] ?? row.id}</span>
                    <span className="tabular-nums text-muted">
                      {row.avg} · {row.n}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="panel">
          <h2 className="font-display text-3xl">{t.traffic}</h2>
          <VisitSlot rows={stats.days} lang={lang} />
        </section>
        <section className="panel">
          <h2 className="font-display text-3xl">{t.languages}</h2>
          <ul className="mt-3 flex flex-col gap-1">
            {stats.langs.length === 0 ? <li className="text-muted">—</li> : null}
            {stats.langs.map((row) => (
              <li key={row.lang} className="flex justify-between tabular-nums">
                <span className="sc">{row.lang.toUpperCase()}</span>
                <span>{row.n}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 font-display text-3xl">{t.devices}</h2>
          <ul className="mt-3 flex flex-col gap-1">
            {stats.devices.length === 0 ? <li className="text-muted">—</li> : null}
            {stats.devices.map((row) => (
              <li key={row.device} className="flex justify-between tabular-nums">
                <span>{row.device === "mobile" ? t.mobile : t.desktop}</span>
                <span>{row.n}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12">
        <Plate title={t.comments} />
        {stats.comments.length === 0 ? (
          <p className="mt-3 text-muted">{t.noComments}</p>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {stats.comments.map((row) => (
              <li key={row.id} className="panel">
                <p className="italic">«{row.comment}»</p>
                <p className="sc mt-2 text-sm text-muted">
                  {profileById(row.profileId)?.short[lang] ?? row.profileId}
                  {row.rating ? ` · ${row.rating}/5` : ""} · {row.lang.toUpperCase()}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link to="/quiz" className="btn btn-primary mt-8">
          {t.start}
        </Link>
      </section>
    </Shell>
  );
}

function Splits({ dist, lang }: { dist: Distribution; lang: Lang }) {
  const t = copy(lang);
  const rows = useMemo(() => divisiveness(dist).filter((r) => r.total >= 5), [dist]);
  if (rows.length < 4) return null;
  const divisive = [...rows].sort((x, y) => y.split - x.split).slice(0, 6);
  const consensus = [...rows]
    .sort((x, y) => Math.max(y.agree, y.disagree) - Math.max(x.agree, x.disagree))
    .slice(0, 6);
  const List = ({ items }: { items: typeof rows }) => (
    <ul className="mt-4 divide-y divide-line">
      {items.map((r) => (
        <li key={r.question.id} className="py-3">
          <p>{lang === "en" ? r.question.en : r.question.it}</p>
          <div className="mt-2 flex h-2.5 overflow-hidden border border-ink/50">
            <span style={{ width: `${r.disagree}%`, background: "var(--color-accent-2)" }} />
            <span className="flex-1 bg-paper-2" />
            <span style={{ width: `${r.agree}%`, background: "var(--color-accent)" }} />
          </div>
          <p className="mt-1 flex justify-between text-sm tabular-nums text-muted">
            <span>
              {r.disagree}% {t.disagreeShort}
            </span>
            <span>
              {r.agree}% {t.agreeShort}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="panel">
        <h2 className="font-display text-3xl">{t.divisiveTitle}</h2>
        <p className="mt-1 text-base text-muted">{t.divisiveHelp}</p>
        <List items={divisive} />
      </div>
      <div className="panel">
        <h2 className="font-display text-3xl">{t.consensusTitle}</h2>
        <p className="mt-1 text-base text-muted">{t.consensusHelp}</p>
        <List items={consensus} />
      </div>
    </section>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="kicker !text-[0.8rem]">{label}</dt>
      <dd className="mt-1 font-display text-4xl tabular-nums">{value}</dd>
    </div>
  );
}
