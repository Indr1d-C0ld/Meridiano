import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { CompassPlane } from "@/components/compass-plane";
import { Corners, Plate, Rule, roman } from "@/components/ornaments";
import { Shell } from "@/components/shell";
import { WindRose } from "@/components/wind-rose";
import {
  AXES,
  AXIS_COLOR,
  META,
  PROFILES,
  distance4,
  signed,
  type Lang,
  type Profile,
} from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/atlante")({
  head: ({ match }) => {
    const t = copy(match.context.lang);
    return {
      meta: pageMeta({
        title: `Meridiano · ${t.navAtlas}`,
        description: t.homeAtlasText,
        path: "atlante",
      }),
    };
  },
  component: AtlasPage,
});

function AtlasPage() {
  const { lang } = useLang();
  const t = copy(lang);
  const neighbours = useMemo(() => {
    const map = new Map<string, Profile[]>();
    for (const p of PROFILES) {
      map.set(
        p.id,
        PROFILES.filter((q) => q.id !== p.id)
          .sort((x, y) => distance4(p, x) - distance4(p, y))
          .slice(0, 2),
      );
    }
    return map;
  }, []);

  return (
    <Shell wide>
      <p className="kicker">{t.heroKicker}</p>
      <h1 className="mt-3 font-display text-[3rem] leading-none sm:text-[4rem]">{t.atlasTitle}</h1>
      <p className="mt-5 max-w-3xl text-[1.2rem] leading-relaxed text-muted">{t.atlasLead}</p>

      <section className="mt-10 grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="panel relative !p-5 sm:!p-7">
          <Corners />
          <h2 className="font-display text-3xl">{t.atlasChart}</h2>
          <div className="mt-3">
            <CompassPlane you={null} crowd={[]} lang={lang} initialFamilies />
          </div>
        </div>
        <nav className="columns-2 gap-6 text-[1.05rem]" aria-label={t.atlasPlates}>
          {PROFILES.map((p, i) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              className="mb-1.5 flex break-inside-avoid items-baseline gap-2 hover:text-accent-2"
            >
              <span className="sc w-10 shrink-0 text-right text-sm text-muted">{roman(i + 1)}</span>
              <span>{p.name[lang]}</span>
            </a>
          ))}
        </nav>
      </section>

      <Rule className="mt-14" star />

      <Plate title={t.atlasPlates} className="mt-10" />
      <ol className="mt-6 grid gap-6 lg:grid-cols-2">
        {PROFILES.map((p, i) => (
          <PlateCard
            key={p.id}
            profile={p}
            n={i + 1}
            lang={lang}
            near={neighbours.get(p.id) ?? []}
          />
        ))}
      </ol>

      <div className="mt-12 flex justify-center">
        <Link to="/quiz" className="btn btn-primary !px-7">
          {t.start}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </Shell>
  );
}

function PlateCard({
  profile: p,
  n,
  lang,
  near,
}: {
  profile: Profile;
  n: number;
  lang: Lang;
  near: Profile[];
}) {
  const t = copy(lang);
  return (
    <li
      id={p.id}
      className="panel scroll-mt-28 transition-shadow target:shadow-[inset_0_0_0_2px_var(--color-accent-2)]"
    >
      <div className="flex gap-5">
        <div className="w-28 shrink-0 sm:w-32">
          <WindRose scores={p} lang={lang} labels={false} animate={false} className="w-full" />
          <p className="mt-1 text-center text-xs tabular-nums text-muted">
            {AXES.map((a) => (
              <span key={a} style={{ color: AXIS_COLOR[a] }} className="mx-0.5">
                {a.toUpperCase()}
                {signed(p[a])}
              </span>
            ))}
          </p>
        </div>
        <div className="min-w-0">
          <p className="kicker">
            {t.plate} {roman(n)}
          </p>
          <h3 className="mt-1 font-display text-[1.9rem] leading-tight">{p.name[lang]}</h3>
          <p className="mt-1 italic text-muted">
            {p.figure} · {p.years}
          </p>
        </div>
      </div>
      <p className="mt-4">{p.blurb[lang]}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {p.values[lang].map((v) => (
          <span key={v} className="chip !text-[0.9rem]">
            {v}
          </span>
        ))}
      </div>
      <dl className="mt-4 grid gap-3 text-base">
        <div>
          <dt className="kicker !text-[0.82rem]">{p.figure}</dt>
          <dd className="mt-0.5">
            <span className="italic text-muted">{p.role[lang]}. </span>
            {p.why[lang]}
          </dd>
        </div>
        <div>
          <dt className="kicker !text-[0.82rem]">{t.alsoLabel}</dt>
          <dd className="mt-0.5 italic">{p.also.join(", ")}</dd>
        </div>
        <div>
          <dt className="kicker !text-[0.82rem]">{t.critiqueLabel}</dt>
          <dd className="mt-0.5">{p.critique[lang]}</dd>
        </div>
        <div>
          <dt className="kicker !text-[0.82rem]">{t.nearestTo}</dt>
          <dd className="mt-0.5">
            {near.map((q, i) => (
              <span key={q.id}>
                {i > 0 ? " · " : ""}
                <a href={`#${q.id}`} className="link">
                  {q.name[lang]}
                </a>
              </span>
            ))}
          </dd>
        </div>
      </dl>
      <p className="sr-only">{AXES.map((a) => `${META[a][lang]} ${signed(p[a])}`).join(", ")}</p>
    </li>
  );
}
