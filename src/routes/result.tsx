import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Copy, Share2, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AxisBars, Meters } from "@/components/axis-bars";
import { CompassPlane } from "@/components/compass-plane";
import { Corners, Plate, Rule } from "@/components/ornaments";
import { Shell } from "@/components/shell";
import { WindRose } from "@/components/wind-rose";
import {
  AXES,
  AXIS_COLOR,
  META,
  POLES,
  PROFILES,
  axisReadings,
  choiceLabel,
  contributions,
  profileById,
  rankProfiles,
  signed,
  type Axis,
  type Lang,
  type Profile,
  type Scores,
} from "@/lib/compass/bank";
import { eraseData, getAssessment, submitFeedback } from "@/lib/compass/fns";
import { copy, errText } from "@/lib/compass/i18n";
import { useLang, visitorKey } from "@/lib/compass/lang";
import { forgetLast, readLast, rememberLast } from "@/lib/compass/last";
import {
  narrative,
  percentiles,
  rareAnswers,
  tensions,
  topicMap,
  type Percentiles,
} from "@/lib/compass/reading";
import { absoluteUrl, pageMeta } from "@/lib/site";

export const Route = createFileRoute("/result")({
  validateSearch: (search: Record<string, unknown>) => ({
    id: typeof search.id === "number" ? search.id : Number(search.id) || 0,
  }),
  head: ({ match }) => ({
    meta: pageMeta({
      title: `Meridiano · ${copy(match.context.lang).resultKicker}`,
      path: "result",
      hidden: true,
    }),
  }),
  component: ResultPage,
});

type Pack = Extract<Awaited<ReturnType<typeof getAssessment>>, { ok: true }>;

function ResultPage() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();
  const { lang } = useLang();
  const t = copy(lang);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error" | "erased">("loading");
  const [error, setError] = useState("");
  const [pack, setPack] = useState<Pack | null>(null);

  useEffect(() => {
    if (!id) {
      const last = readLast();
      if (last) void navigate({ to: "/result", search: { id: last.id }, replace: true });
      else setState("empty");
      return;
    }
    let live = true;
    setState("loading");
    const load = getAssessment({ data: { id, visitorKey: visitorKey() } }).catch(() => ({
      ok: false as const,
      error: "network",
    }));
    void load.then((res) => {
      if (!live) return;
      if (!res.ok) {
        if (res.error === "own") forgetLast(id);
        setError(errText(res.error, lang));
        setState("error");
        return;
      }
      const { profileId, createdAt } = res.assessment;
      rememberLast({ id, profileId, at: createdAt });
      setPack(res);
      setState("ready");
    });
    return () => {
      live = false;
    };
  }, [id, lang, navigate]);

  if (state === "loading") {
    return (
      <Shell>
        <p className="animate-pulse text-muted">{t.loading}…</p>
      </Shell>
    );
  }
  if (state !== "ready" || !pack) {
    const erased = state === "erased";
    return (
      <Shell>
        <h1 className="font-display text-5xl">
          {erased ? t.erasedTitle : error ? error : t.emptyResult}
        </h1>
        {erased ? (
          <p className="mt-4 max-w-xl text-muted" role="status">
            {t.erasedText}
          </p>
        ) : null}
        <Link to="/quiz" className="btn btn-primary mt-8">
          {t.start}
        </Link>
      </Shell>
    );
  }

  return <Verdict pack={pack} setPack={setPack} onErased={() => setState("erased")} lang={lang} />;
}

function meanOf(points: Scores[]): Scores | null {
  if (points.length < 5) return null;
  const sum = { e: 0, a: 0, c: 0, s: 0 };
  for (const p of points) for (const a of AXES) sum[a] += p[a];
  return {
    e: Math.round(sum.e / points.length),
    a: Math.round(sum.a / points.length),
    c: Math.round(sum.c / points.length),
    s: Math.round(sum.s / points.length),
  };
}

function Verdict({
  pack,
  setPack,
  onErased,
  lang,
}: {
  pack: Pack;
  setPack: (p: Pack) => void;
  onErased: () => void;
  lang: Lang;
}) {
  const t = copy(lang);
  const row = pack.assessment;
  const ranked = useMemo(() => rankProfiles(row), [row]);
  const profile = profileById(row.profileId) ?? PROFILES[0];
  const best = ranked.find((r) => r.profile.id === profile.id) ?? ranked[0];
  const affinity = row.cautious
    ? Math.round((best.affinity * row.confidence) / 100)
    : best.affinity;
  const second = ranked.find((r) => r.profile.id !== profile.id);
  const secondClose = second != null && second.distance - best.distance < 16;
  const readings = axisReadings(row, lang);
  const mean = useMemo(() => meanOf(pack.crowd), [pack.crowd]);
  const pct = useMemo(() => percentiles(row, pack.crowd), [row, pack.crowd]);
  const story = narrative(row, lang, pct);
  const date = new Date(row.createdAt).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const portrait = row.cautious
    ? t.portraitFar
    : affinity >= 70
      ? t.portraitNear
      : affinity >= 55
        ? t.portraitPlausible
        : t.portraitFar;

  return (
    <Shell wide>
      {/* cartouche */}
      <section className="panel relative animate-rise overflow-hidden !p-7 sm:!p-12">
        <Corners />
        <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="kicker">
              {t.resultKicker} · {t.modeName[row.mode] ?? row.mode} · {date}
            </p>
            <h1 className="mt-3 font-display text-[2.5rem] leading-[0.98] [overflow-wrap:anywhere] sm:text-[4.4rem]">
              {profile.name[lang]}
            </h1>
            <p className="mt-5 max-w-2xl text-[1.25rem] leading-relaxed">{profile.blurb[lang]}</p>
            {row.cautious ? (
              <p className="mt-4 max-w-2xl border-l-2 border-accent-2 bg-accent-2/8 px-4 py-3 text-base">
                {t.cautious}
              </p>
            ) : null}
            <p className="kicker mt-6">{t.coordinates}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {AXES.map((axis) => (
                <span key={axis} className="chip tabular-nums" style={{ color: AXIS_COLOR[axis] }}>
                  {META[axis][lang]} {signed(row[axis])}
                </span>
              ))}
            </div>
            <div className="mt-7 max-w-md">
              <Meters
                items={[
                  { label: t.confidence, value: row.confidence },
                  { label: t.intensity, value: row.intensity },
                  { label: t.coherence, value: row.coherence },
                ]}
              />
            </div>
          </div>
          <figure>
            <WindRose
              scores={row}
              lang={lang}
              ghost={mean}
              className="mx-auto w-full max-w-[26rem]"
            />
            <figcaption className="mx-auto mt-2 max-w-sm text-center text-sm italic text-muted">
              {t.roseHelp}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* reading */}
      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <Plate n={1} title={t.readingTitle}>
          <div className="mt-4 space-y-3 text-[1.2rem] leading-relaxed">
            {story.map((p, i) => (
              <p key={i} className={i === 0 ? "drop-cap" : ""}>
                {p}
              </p>
            ))}
          </div>
        </Plate>
        <aside className="self-start border-l border-line pl-6">
          <p className="kicker">{t.nearestTitle}</p>
          <ol className="mt-3 space-y-2">
            {ranked.slice(0, 3).map((r, i) => (
              <li key={r.profile.id} className="flex items-baseline justify-between gap-3">
                <Link to="/atlante" hash={r.profile.id} className="link">
                  {r.profile.name[lang]}
                </Link>
                <span className="tabular-nums text-muted">{i === 0 ? affinity : r.affinity}</span>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      {/* axes + compass */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <AxisBars readings={readings} meanByAxis={mean ?? undefined} />
        </div>
        <div className="panel">
          <h2 className="font-display text-3xl">{t.compassTitle}</h2>
          <p className="mt-1 text-base text-muted">{t.compassHelp}</p>
          <div className="mt-4">
            <CompassPlane
              you={row}
              crowd={pack.crowd}
              lang={lang}
              highlight={profile.id}
              mean={mean}
            />
          </div>
        </div>
      </section>

      {pct ? <CrowdCompare pct={pct} you={row} lang={lang} /> : null}

      <Rule className="mt-14" star />

      <Tensions answers={row.answers} lang={lang} />
      <Topics answers={row.answers} lang={lang} />
      <Moved answers={row.answers} lang={lang} />
      {Object.keys(pack.dist).length > 0 ? (
        <Rare answers={row.answers} dist={pack.dist} lang={lang} />
      ) : null}

      <Rule className="mt-14" star />

      {/* nearest families + figure */}
      <section className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Nearest ranked={ranked} lang={lang} />
        {pack.showFigures ? (
          <FigureCard
            profile={profile}
            lang={lang}
            portrait={portrait}
            affinity={affinity}
            second={secondClose && second ? second.profile : null}
          />
        ) : (
          <div className="panel text-muted">{t.noFigure}</div>
        )}
      </section>

      {pack.history.length > 1 ? <History pack={pack} lang={lang} /> : null}

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <SharePanel token={row.shareToken} profileName={profile.name[lang]} lang={lang} />
        <RatingPanel pack={pack} setPack={setPack} lang={lang} />
      </section>

      <ErasePanel id={row.id} many={pack.history.length > 1} onErased={onErased} lang={lang} />

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link to="/quiz" search={{ mode: "completo" }} className="btn btn-ghost">
          {t.redo}
        </Link>
        <Link to="/stats" className="btn btn-primary">
          {t.toStats}
        </Link>
      </div>
    </Shell>
  );
}

function CrowdCompare({ pct, you, lang }: { pct: Percentiles; you: Scores; lang: Lang }) {
  const t = copy(lang);
  return (
    <section className="mt-6 panel">
      <h2 className="font-display text-3xl">{t.crowdCompareTitle}</h2>
      <p className="mt-1 text-base text-muted">{t.crowdCompareHelp}</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {AXES.map((axis) => {
          const up = you[axis] >= 0;
          const share = up ? pct[axis] : 100 - pct[axis];
          return (
            <li key={axis}>
              <p className="sc text-base" style={{ color: AXIS_COLOR[axis] }}>
                {META[axis][lang]}
              </p>
              <p className="mt-1 font-display text-4xl tabular-nums">{share}%</p>
              <p className="text-base text-muted">
                {t.pctAbove} «{POLES[axis][lang][up ? 1 : 0].toLowerCase()}» {t.pctOf} {share}%{" "}
                {t.pctParticipants}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Tensions({ answers, lang }: { answers: Record<number, number>; lang: Lang }) {
  const t = copy(lang);
  const list = useMemo(() => tensions(answers), [answers]);
  if (Object.keys(answers).length === 0) return null;
  return (
    <section className="mt-12">
      <Plate n={2} title={t.tensionsTitle} lead={t.tensionsHelp} />
      {list.length === 0 ? (
        <p className="mt-5 text-muted">{t.noTensions}</p>
      ) : (
        <ul className="mt-6 grid gap-5 lg:grid-cols-2">
          {list.slice(0, 4).map((item) => (
            <li key={item.axis} className="panel">
              <p className="sc text-base" style={{ color: AXIS_COLOR[item.axis] }}>
                {META[item.axis][lang]}
              </p>
              <div className="mt-3 grid gap-4">
                {[item.pro, item.contra].map((m) => (
                  <div
                    key={m.question.id}
                    className="border-l-2 pl-4"
                    style={{ borderColor: AXIS_COLOR[item.axis] }}
                  >
                    <p className="italic">«{lang === "en" ? m.question.en : m.question.it}»</p>
                    <p className="mt-1 text-base text-muted">
                      {choiceLabel(m.answer, lang)} · {t.tensionPulls}{" "}
                      <span className="text-ink">
                        {POLES[item.axis][lang][m.delta > 0 ? 1 : 0].toLowerCase()}
                      </span>{" "}
                      ({signed(m.delta)} {t.pts})
                    </p>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Topics({ answers, lang }: { answers: Record<number, number>; lang: Lang }) {
  const t = copy(lang);
  const list = useMemo(() => topicMap(answers, lang), [answers, lang]);
  if (list.length === 0) return null;
  return (
    <section className="mt-12">
      <Plate n={3} title={t.topicsTitle} lead={t.topicsHelp} />
      <ul className="panel mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
        {list.map((item) => {
          const color = AXIS_COLOR[item.axis];
          const pos = 50 + item.value / 2;
          return (
            <li key={item.topic}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-xl">{item.label}</span>
                <span className="text-base tabular-nums" style={{ color }}>
                  {signed(item.value)}
                </span>
              </div>
              <div className="relative mt-1 h-3">
                <span className="absolute inset-x-0 top-1/2 h-px bg-ink/40" />
                <span className="absolute left-1/2 top-0 h-3 w-px bg-ink/60" />
                <span
                  className="absolute top-1/2 h-1.5 -translate-y-1/2"
                  style={{
                    left: `${Math.min(50, pos)}%`,
                    width: `${Math.abs(item.value) / 2}%`,
                    background: color,
                    opacity: 0.75,
                  }}
                />
                <span
                  className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-card"
                  style={{ left: `${pos}%`, background: color }}
                />
              </div>
              <div className="mt-0.5 flex justify-between text-sm italic text-muted">
                <span>{POLES[item.axis][lang][0]}</span>
                <span className="sc not-italic">
                  {META[item.axis][lang]} · {item.n}
                </span>
                <span>{POLES[item.axis][lang][1]}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Moved({ answers, lang }: { answers: Record<number, number>; lang: Lang }) {
  const t = copy(lang);
  const moves = useMemo(() => contributions(answers), [answers]);
  const [axis, setAxis] = useState<Axis>("e");
  if (Object.keys(answers).length === 0) return null;
  const list = moves[axis].slice(0, 5);
  return (
    <section className="mt-12">
      <Plate n={4} title={t.movedTitle} lead={t.movedHelp} />
      <div className="panel mt-6">
        <div className="tabs" role="tablist">
          {AXES.map((a) => (
            <button
              key={a}
              type="button"
              role="tab"
              className="tab"
              aria-selected={axis === a}
              onClick={() => setAxis(a)}
            >
              {META[a][lang]}
            </button>
          ))}
        </div>
        {list.length === 0 ? (
          <p className="mt-5 text-muted">{t.noMoves}</p>
        ) : (
          <ol key={axis} className="mt-4 divide-y divide-line">
            {list.map((m) => {
              const toward = m.delta < 0 ? POLES[axis][lang][0] : POLES[axis][lang][1];
              return (
                <li
                  key={m.question.id}
                  className="grid animate-fade gap-2 py-4 sm:grid-cols-[1fr_auto] sm:gap-6"
                >
                  <div>
                    <p>{lang === "en" ? m.question.en : m.question.it}</p>
                    <p className="mt-1 text-base text-muted">
                      {t.youAnswered}:{" "}
                      <span className="text-ink">{choiceLabel(m.answer, lang)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:justify-end">
                    <span
                      className="border px-3 py-0.5 font-display text-lg tabular-nums"
                      style={{ color: AXIS_COLOR[axis], borderColor: AXIS_COLOR[axis] }}
                    >
                      {signed(m.delta)} {t.pts}
                    </span>
                    <span className="text-base italic text-muted">→ {toward}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

function Rare({
  answers,
  dist,
  lang,
}: {
  answers: Record<number, number>;
  dist: Pack["dist"];
  lang: Lang;
}) {
  const t = copy(lang);
  const list = useMemo(() => rareAnswers(answers, dist), [answers, dist]);
  return (
    <section className="mt-12">
      <Plate n={5} title={t.rareTitle} lead={t.rareHelp} />
      {list.length === 0 ? (
        <p className="mt-5 text-muted">{t.rareNone}</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {list.slice(0, 6).map((r) => (
            <li key={r.question.id} className="panel flex gap-5">
              <div className="shrink-0 text-center">
                <p className="font-display text-4xl tabular-nums text-accent-2">{r.share}%</p>
                <p className="text-sm text-muted">{t.rareShare}</p>
              </div>
              <div>
                <p className="italic">«{lang === "en" ? r.question.en : r.question.it}»</p>
                <p className="mt-1 text-base text-muted">
                  {t.youAnswered}: <span className="text-ink">{choiceLabel(r.answer, lang)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Nearest({ ranked, lang }: { ranked: ReturnType<typeof rankProfiles>; lang: Lang }) {
  const t = copy(lang);
  const [all, setAll] = useState(false);
  const list = all ? ranked : ranked.slice(0, 6);
  return (
    <div className="panel">
      <h2 className="font-display text-3xl">{t.nearestTitle}</h2>
      <p className="mt-1 text-base text-muted">{t.nearestHelp}</p>
      <ol className="mt-5 flex flex-col gap-3">
        {list.map((r, i) => (
          <li key={r.profile.id}>
            <div className="flex items-baseline justify-between gap-3">
              <Link
                to="/atlante"
                hash={r.profile.id}
                className={`hover:underline ${i === 0 ? "font-display text-xl" : ""}`}
              >
                <span className="sc mr-2 tabular-nums text-muted">{i + 1}.</span>
                {r.profile.name[lang]}
              </Link>
              <span className="tabular-nums text-muted">{r.affinity}</span>
            </div>
            <div className="mt-1 flex h-1.5 border border-ink/50">
              <div
                className="h-full transition-[width] duration-700"
                style={{
                  width: `${Math.max(2, r.affinity)}%`,
                  background: i === 0 ? "var(--color-accent-2)" : "var(--color-ink)",
                  opacity: i === 0 ? 1 : 0.5,
                }}
              />
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="link mt-4 text-base" onClick={() => setAll(!all)}>
        {all ? t.fewerFamilies : t.allFamilies}
      </button>
    </div>
  );
}

function FigureCard({
  profile,
  lang,
  portrait,
  affinity,
  second,
}: {
  profile: Profile;
  lang: Lang;
  portrait: string;
  affinity: number;
  second: Profile | null;
}) {
  const t = copy(lang);
  return (
    <div className="panel relative flex flex-col !p-7">
      <Corners color="var(--color-accent-2)" size={26} />
      <p className="kicker">{portrait}</p>
      <h2 className="mt-2 font-display text-5xl">{profile.figure}</h2>
      <p className="mt-1 text-base italic text-muted">
        {profile.years} · {profile.role[lang]}
      </p>
      <p className="mt-4 text-[1.1rem]">{profile.why[lang]}</p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="kicker !text-[0.85rem]">{t.valuesLabel}</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {profile.values[lang].map((v) => (
              <span key={v} className="chip !text-[0.9rem]">
                {v}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="kicker !text-[0.85rem]">{t.alsoLabel}</dt>
          <dd className="mt-1 italic">{profile.also.join(", ")}</dd>
        </div>
      </dl>
      <div className="mt-5 border-t border-line pt-4">
        <p className="kicker !text-[0.85rem]">{t.critiqueLabel}</p>
        <p className="mt-1 text-base">{profile.critique[lang]}</p>
      </div>
      <div className="mt-5">
        <div className="flex justify-between text-base">
          <span className="text-muted">{t.affinity}</span>
          <span className="font-display text-xl tabular-nums">{affinity}</span>
        </div>
        <div className="mt-1 h-2 border border-ink/50">
          <div className="h-full bg-accent" style={{ width: `${affinity}%` }} />
        </div>
      </div>
      {second ? (
        <p className="mt-4 text-base text-muted">
          {t.secondEcho}:{" "}
          <Link to="/atlante" hash={second.id} className="link">
            {second.name[lang]}
          </Link>{" "}
          · {second.figure}
        </p>
      ) : null}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
        <p className="max-w-sm text-sm italic text-muted">{t.figureNote}</p>
        <Link to="/atlante" hash={profile.id} className="link text-base">
          {t.atlasLink} →
        </Link>
      </div>
    </div>
  );
}

function History({ pack, lang }: { pack: Pack; lang: Lang }) {
  const t = copy(lang);
  const items = [...pack.history].reverse();
  return (
    <section className="panel mt-6">
      <h2 className="font-display text-3xl">{t.historyTitle}</h2>
      <p className="mt-1 text-base text-muted">{t.historyHelp}</p>
      <div className="mt-5 overflow-x-auto" role="region" aria-label={t.historyTitle} tabIndex={0}>
        <table className="w-full min-w-[34rem] text-left">
          <thead className="sc text-muted">
            <tr>
              <th className="py-2 pr-3 font-normal">{t.when}</th>
              <th className="py-2 pr-3 font-normal">{t.profile}</th>
              {AXES.map((a) => (
                <th key={a} className="py-2 pr-3 font-normal" style={{ color: AXIS_COLOR[a] }}>
                  {META[a][lang]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((h) => {
              const on = h.id === pack.assessment.id;
              return (
                <tr key={h.id} className={`border-t border-line ${on ? "font-semibold" : ""}`}>
                  <td className="py-2 pr-3 tabular-nums">
                    <Link to="/result" search={{ id: h.id }} className="hover:underline">
                      {new Date(h.createdAt).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Link>
                    {on ? <span className="ml-2 text-sm text-accent-2">· {t.current}</span> : null}
                  </td>
                  <td className="py-2 pr-3">
                    {profileById(h.profileId)?.short[lang] ?? h.profileId}
                  </td>
                  {AXES.map((a) => (
                    <td key={a} className="py-2 pr-3 tabular-nums">
                      {signed(h[a])}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SharePanel({
  token,
  profileName,
  lang,
}: {
  token: string;
  profileName: string;
  lang: Lang;
}) {
  const t = copy(lang);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setUrl(absoluteUrl(`p/${token}`));
    setCanShare(typeof navigator.share === "function");
  }, [token]);
  return (
    <div className="panel min-w-0">
      <h2 className="font-display text-3xl">{t.shareTitle}</h2>
      <p className="mt-1 text-base text-muted">{t.shareHelp}</p>
      <div className="mt-4 flex items-center gap-2 border border-line bg-paper/70 px-3 py-2">
        <code className="min-w-0 flex-1 truncate text-sm">{url}</code>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            void navigator.clipboard?.writeText(url).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            });
          }}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? t.copied : t.copyLink}
        </button>
        {canShare ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              void navigator
                .share({ title: `Meridiano · ${profileName}`, url })
                .catch(() => undefined)
            }
          >
            <Share2 className="size-4" />
            {t.shareNative}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Erase one verdict or all of them, with a second step to confirm. */
function ErasePanel({
  id,
  many,
  onErased,
  lang,
}: {
  id: number;
  many: boolean;
  onErased: () => void;
  lang: Lang;
}) {
  const t = copy(lang);
  const [ask, setAsk] = useState<"one" | "all" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const erase = async () => {
    setBusy(true);
    setError("");
    const all = ask === "all";
    const res = await eraseData({
      data: all ? { visitorKey: visitorKey() } : { visitorKey: visitorKey(), id },
    }).catch(() => ({ ok: false as const, error: "network" }));
    setBusy(false);
    if (!res.ok) {
      setError(errText(res.error, lang));
      return;
    }
    if (all) {
      forgetLast();
      localStorage.removeItem("meridiano-visitor");
    } else {
      forgetLast(id);
    }
    window.scrollTo({ top: 0 });
    onErased();
  };

  return (
    <section className="panel no-print mt-6">
      <h2 className="font-display text-3xl">{t.eraseTitle}</h2>
      <p className="mt-1 max-w-3xl text-base text-muted">
        {t.eraseHelp}{" "}
        <Link to="/metodo" hash="m-6" className="link">
          {t.privacyMore}
        </Link>
      </p>
      {ask ? (
        <div className="mt-4" role="alertdialog" aria-labelledby="erase-ask">
          <p id="erase-ask" className="text-[1.15rem]">
            {ask === "all" ? t.eraseSureAll : t.eraseSureOne}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              autoFocus
              disabled={busy}
              onClick={() => setAsk(null)}
            >
              {t.eraseNo}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void erase()}
            >
              {t.eraseYes}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => setAsk("one")}>
            {t.eraseOne}
          </button>
          {many ? (
            <button type="button" className="btn btn-ghost" onClick={() => setAsk("all")}>
              {t.eraseAll}
            </button>
          ) : null}
        </div>
      )}
      {error ? (
        <p className="mt-3 text-accent-2" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function RatingPanel({
  pack,
  setPack,
  lang,
}: {
  pack: Pack;
  setPack: (p: Pack) => void;
  lang: Lang;
}) {
  const t = copy(lang);
  const row = pack.assessment;
  const [rating, setRating] = useState(row.rating ?? 0);
  const [comment, setComment] = useState(row.comment ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = row.rating != null;

  const send = async () => {
    setBusy(true);
    setNote("");
    const res = await submitFeedback({
      data: { id: row.id, visitorKey: visitorKey(), rating, comment },
    }).catch(() => ({ ok: false as const, error: "network" }));
    setBusy(false);
    if (!res.ok) {
      setNote(res.error === "rated" ? t.alreadyRated : errText(res.error, lang));
      return;
    }
    setNote(res.status === "pending" ? t.ratingPending : t.ratingSaved);
    setPack({ ...pack, assessment: { ...row, rating, comment: comment.trim() || null } });
  };

  return (
    <div className="panel min-w-0">
      <h2 className="font-display text-3xl">{t.rateTitle}</h2>
      <p className="mt-1 text-base text-muted">{t.rateHelp}</p>
      <div className="mt-4 flex gap-1" role="radiogroup" aria-label={t.rateTitle}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-label={`${value}/5`}
            aria-checked={rating === value}
            disabled={locked}
            onClick={() => setRating(value)}
            className="inline-flex size-11 items-center justify-center transition-transform hover:scale-110"
          >
            <Star
              className={
                value <= rating ? "size-7 fill-accent-2 text-accent-2" : "size-7 text-line"
              }
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex max-w-[15rem] justify-between text-sm italic text-muted">
        <span>{t.rate1}</span>
        <span>{t.rate5}</span>
      </div>
      {pack.commentsEnabled && !locked ? (
        <label className="mt-5 block text-base">
          {t.commentLabel}
          <textarea
            className="mt-2"
            maxLength={280}
            value={comment}
            placeholder={t.commentPlaceholder}
            onChange={(event) => setComment(event.target.value)}
          />
          <span className="mt-1 block text-right text-sm tabular-nums text-muted">
            {comment.length}/280
          </span>
        </label>
      ) : null}
      {!locked ? (
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={rating < 1 || busy}
          onClick={() => void send()}
        >
          {t.sendRating}
        </button>
      ) : (
        <p className="mt-4 text-base text-muted" role="status">
          {note || t.alreadyRated}
        </p>
      )}
      {note && !locked ? (
        <p className="mt-3 text-base" role="alert">
          {note}
        </p>
      ) : null}
    </div>
  );
}
