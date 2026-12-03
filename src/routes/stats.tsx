import { createFileRoute, Link } from "@tanstack/react-router";
import { FamilySlot, RadarSlot, RatingSlot, VisitSlot } from "@/components/charts";
import { CompassPlane } from "@/components/compass-plane";
import { Shell, Pending } from "@/components/shell";
import { AXES, AXIS_COLOR, META, profileById } from "@/lib/compass/bank";
import { getHomeData } from "@/lib/compass/fns";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";

export const Route = createFileRoute("/stats")({
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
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
        <h1 className="font-display text-4xl">{t.statsTitle}</h1>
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
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">{t.statsTitle}</h1>
      {stats.total === 0 ? <p className="mt-4 max-w-xl text-muted">{t.statsEmpty}</p> : null}

      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
        <Cell label={t.kpiTotal} value={String(stats.total)} />
        <Cell label={t.kpiPeople} value={String(stats.visitors)} />
        <Cell label={t.kpiRated} value={String(stats.rated)} />
        <Cell label={t.kpiAvg} value={stats.avgRating == null ? "—" : String(stats.avgRating)} />
        <Cell label={t.kpiConf} value={String(stats.avgConfidence)} />
        <Cell label={t.kpiCautious} value={`${stats.cautiousShare}%`} />
      </dl>

      <section className="panel mt-8">
        <h2 className="font-display text-2xl">{t.compassTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.compassHelp}</p>
        <div className="mt-4">
          <CompassPlane
            you={null}
            crowd={stats.points}
            lang={lang}
            mean={stats.total > 0 ? stats.means : null}
          />
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="font-display text-2xl">{t.families}</h2>
          {families.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t.statsEmpty}</p>
          ) : (
            <FamilySlot rows={families} />
          )}
        </section>
        <section className="panel">
          <h2 className="font-display text-2xl">{t.means}</h2>
          <p className="mt-2 text-sm text-muted">{t.radarHelp}</p>
          <RadarSlot scores={stats.means} lang={lang} />
          <ul className="mt-2 grid grid-cols-2 gap-2 text-sm tabular-nums text-muted">
            {AXES.map((a) => (
              <li key={a} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: AXIS_COLOR[a] }} />
                {META[a][lang]} {signed(stats.means[a])}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="font-display text-2xl">{t.ratings}</h2>
          <RatingSlot rows={ratings} />
        </section>
        <section className="panel">
          <h2 className="font-display text-2xl">{t.traffic}</h2>
          <VisitSlot rows={stats.days} lang={lang} />
        </section>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="panel">
          <h2 className="font-display text-2xl">{t.languages}</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {stats.langs.length === 0 ? <li className="text-muted">—</li> : null}
            {stats.langs.map((row) => (
              <li key={row.lang} className="flex justify-between tabular-nums">
                <span>{row.lang.toUpperCase()}</span>
                <span>{row.n}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2 className="font-display text-2xl">{t.devices}</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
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

      {stats.byProfileRating.length > 0 ? (
        <section className="panel mt-6">
          <h2 className="font-display text-2xl">{t.realismByFamily}</h2>
          <p className="mt-2 text-sm text-muted">{t.realismNote}</p>
          <ul className="mt-4 divide-y divide-line">
            {stats.byProfileRating.map((row) => (
              <li key={row.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                <span>{profileById(row.id)?.name[lang] ?? row.id}</span>
                <span className="tabular-nums text-muted">
                  {row.avg} · {row.n}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="font-display text-2xl">{t.comments}</h2>
        {stats.comments.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t.noComments}</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {stats.comments.map((row) => (
              <li key={row.id} className="panel">
                <p>{row.comment}</p>
                <p className="mt-2 text-xs text-muted">
                  {profileById(row.profileId)?.short[lang] ?? row.profileId}
                  {row.rating ? ` · ${row.rating}/5` : ""} · {row.lang.toUpperCase()}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link to="/quiz" className="btn btn-primary mt-6">
          {t.start}
        </Link>
      </section>
    </Shell>
  );
}

function signed(n: number) {
  return n > 0 ? `+${n}` : String(n);
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-4 py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
