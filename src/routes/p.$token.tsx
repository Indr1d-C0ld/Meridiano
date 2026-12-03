import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { AxisBars } from "@/components/axis-bars";
import { CompassPlane } from "@/components/compass-plane";
import { Corners } from "@/components/ornaments";
import { Pending, Shell } from "@/components/shell";
import { WindRose } from "@/components/wind-rose";
import {
  AXES,
  AXIS_COLOR,
  META,
  axisReadings,
  profileById,
  rankProfiles,
  signed,
} from "@/lib/compass/bank";
import { getSharedPortrait } from "@/lib/compass/fns";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";

export const Route = createFileRoute("/p/$token")({
  loader: ({ params }) => getSharedPortrait({ data: { token: params.token } }),
  head: ({ loaderData }) => {
    const p = loaderData?.ok ? profileById(loaderData.portrait.profileId) : null;
    return {
      meta: p
        ? [
            { title: `Meridiano · ${p.name.it}` },
            { property: "og:title", content: `Meridiano · ${p.name.it}` },
            { property: "og:description", content: p.blurb.it },
          ]
        : [],
    };
  },
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  component: SharedPage,
});

function SharedPage() {
  const data = Route.useLoaderData();
  const { lang } = useLang();
  const t = copy(lang);

  if (!data.ok) {
    return (
      <Shell>
        <h1 className="font-display text-5xl">{t.sharedMissing}</h1>
        <Link to="/quiz" className="btn btn-primary mt-8">
          {t.start}
        </Link>
      </Shell>
    );
  }

  const row = data.portrait;
  const profile = profileById(row.profileId);
  const nearest = rankProfiles(row).slice(0, 3);
  const date = new Date(row.createdAt).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Shell wide>
      <section className="panel relative animate-rise overflow-hidden !p-7 sm:!p-12">
        <Corners />
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="kicker">
              {t.sharedKicker} · {t.sharedOn} {date}
            </p>
            <h1 className="mt-3 font-display text-[2.5rem] leading-[0.98] [overflow-wrap:anywhere] sm:text-[4.4rem]">
              {profile?.name[lang] ?? row.profileId}
            </h1>
            {profile ? (
              <p className="mt-5 max-w-2xl text-[1.25rem]">{profile.blurb[lang]}</p>
            ) : null}
            {data.showFigures && profile ? (
              <p className="mt-4 text-base text-muted">
                {t.portraitNear}: <span className="italic text-ink">{profile.figure}</span> ·{" "}
                {profile.role[lang]}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2">
              {AXES.map((axis) => (
                <span key={axis} className="chip tabular-nums" style={{ color: AXIS_COLOR[axis] }}>
                  {META[axis][lang]} {signed(row[axis])}
                </span>
              ))}
              <span className="chip tabular-nums">
                {t.confidence}: {row.confidence}
              </span>
            </div>
            {row.cautious ? (
              <p className="mt-4 max-w-2xl text-base text-muted">{t.cautious}</p>
            ) : null}
          </div>
          <WindRose scores={row} lang={lang} className="mx-auto w-full max-w-[24rem]" />
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <AxisBars readings={axisReadings(row, lang)} />
          <h2 className="mt-8 font-display text-2xl">{t.nearestTitle}</h2>
          <ol className="mt-2 flex flex-col gap-1">
            {nearest.map((r, i) => (
              <li key={r.profile.id} className="flex justify-between">
                <Link to="/atlante" hash={r.profile.id} className="link">
                  {i + 1}. {r.profile.name[lang]}
                </Link>
                <span className="tabular-nums text-muted">{r.affinity}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel">
          <h2 className="font-display text-3xl">{t.compassTitle}</h2>
          <div className="mt-4">
            <CompassPlane you={row} crowd={data.crowd} lang={lang} highlight={row.profileId} />
          </div>
        </div>
      </section>

      <div className="mt-10 flex justify-center">
        <Link to="/quiz" className="btn btn-primary !px-7">
          {t.sharedCta}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </Shell>
  );
}
