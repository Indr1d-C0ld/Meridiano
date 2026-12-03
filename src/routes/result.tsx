import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, Share2, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AxisBars, Meters } from "@/components/axis-bars";
import { CompassPlane } from "@/components/compass-plane";
import { Shell } from "@/components/shell";
import {
  AXES,
  AXIS_COLOR,
  META,
  PROFILES,
  axisReadings,
  choiceLabel,
  contributions,
  profileById,
  rankProfiles,
  type Axis,
  type Lang,
} from "@/lib/compass/bank";
import { getAssessment, submitFeedback } from "@/lib/compass/fns";
import { copy, errText } from "@/lib/compass/i18n";
import { useLang, visitorKey } from "@/lib/compass/lang";

export const Route = createFileRoute("/result")({
  validateSearch: (search: Record<string, unknown>) => ({
    id: typeof search.id === "number" ? search.id : Number(search.id) || 0,
  }),
  component: ResultPage,
});

type Pack = Extract<Awaited<ReturnType<typeof getAssessment>>, { ok: true }>;

function ResultPage() {
  const { id } = Route.useSearch();
  const { lang } = useLang();
  const t = copy(lang);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const [error, setError] = useState("");
  const [pack, setPack] = useState<Pack | null>(null);

  useEffect(() => {
    if (!id) {
      setState("empty");
      return;
    }
    let live = true;
    setState("loading");
    void getAssessment({ data: { id, visitorKey: visitorKey() } }).then((res) => {
      if (!live) return;
      if (!res.ok) {
        setError(errText(res.error, lang));
        setState("error");
        return;
      }
      setPack(res);
      setState("ready");
    });
    return () => {
      live = false;
    };
  }, [id, lang]);

  if (state === "loading") {
    return (
      <Shell>
        <p className="animate-pulse text-muted">{t.loading}…</p>
      </Shell>
    );
  }
  if (state !== "ready" || !pack) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">{t.emptyResult}</h1>
        {error ? <p className="mt-4 text-muted">{error}</p> : null}
        <Link to="/quiz" className="btn btn-primary mt-8">
          {t.start}
        </Link>
      </Shell>
    );
  }

  return <Verdict pack={pack} setPack={setPack} lang={lang} />;
}

function Verdict({ pack, setPack, lang }: { pack: Pack; setPack: (p: Pack) => void; lang: Lang }) {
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
  const portrait = row.cautious
    ? t.portraitFar
    : affinity >= 70
      ? t.portraitNear
      : affinity >= 55
        ? t.portraitPlausible
        : t.portraitFar;

  return (
    <Shell wide>
      {/* hero */}
      <section className="panel relative animate-rise overflow-hidden !p-7 sm:!p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full opacity-20 blur-3xl"
          style={{ background: "var(--color-accent-2)" }}
        />
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="kicker">{t.resultKicker}</p>
            <h1 className="mt-3 font-display text-5xl sm:text-6xl">{profile.name[lang]}</h1>
            <p className="mt-5 max-w-2xl text-lg">{profile.blurb[lang]}</p>
            {row.cautious ? (
              <p className="mt-4 max-w-2xl rounded-xl border border-accent-2/40 bg-accent-2/10 px-4 py-3 text-sm">
                {t.cautious}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2">
              {AXES.map((axis) => (
                <span key={axis} className="chip">
                  <span className="size-2 rounded-full" style={{ background: AXIS_COLOR[axis] }} />
                  {META[axis][lang]} {row[axis] > 0 ? "+" : ""}
                  {row[axis]}
                </span>
              ))}
            </div>
          </div>
          <Meters
            items={[
              { label: t.confidence, value: row.confidence },
              { label: t.intensity, value: row.intensity },
              { label: t.coherence, value: row.coherence },
            ]}
          />
        </div>
      </section>

      {/* axes + compass */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <AxisBars readings={readings} />
        </div>
        <div className="panel">
          <h2 className="font-display text-2xl">{t.compassTitle}</h2>
          <p className="mt-2 text-sm text-muted">{t.compassHelp}</p>
          <div className="mt-4">
            <CompassPlane you={row} crowd={pack.crowd} lang={lang} highlight={profile.id} />
          </div>
        </div>
      </section>

      <Moved answers={row.answers} lang={lang} />

      {/* nearest families + figure */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Nearest ranked={ranked} lang={lang} />
        {pack.showFigures ? (
          <div className="panel flex flex-col">
            <p className="kicker">{portrait}</p>
            <h2 className="mt-2 font-display text-4xl">{profile.figure}</h2>
            <p className="mt-1 text-sm text-muted">
              {profile.years} · {profile.role[lang]}
            </p>
            <p className="mt-4">{profile.why[lang]}</p>
            <div className="mt-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">{t.affinity}</span>
                <span className="font-medium tabular-nums">{affinity}</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-paper-2">
                <div className="h-full rounded-full bg-accent" style={{ width: `${affinity}%` }} />
              </div>
            </div>
            {secondClose && second ? (
              <p className="mt-4 text-sm text-muted">
                {t.secondEcho}: <span className="text-ink">{second.profile.name[lang]}</span> ·{" "}
                {second.profile.figure}
              </p>
            ) : null}
            <p className="mt-auto pt-5 text-xs text-muted">{t.figureNote}</p>
          </div>
        ) : (
          <div className="panel text-sm text-muted">{t.noFigure}</div>
        )}
      </section>

      {pack.history.length > 1 ? <History pack={pack} lang={lang} /> : null}

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <SharePanel token={row.shareToken} profileName={profile.name[lang]} lang={lang} />
        <RatingPanel pack={pack} setPack={setPack} lang={lang} />
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link to="/quiz" className="btn btn-ghost">
          {t.redo}
        </Link>
        <Link to="/stats" className="btn btn-primary">
          {t.toStats}
        </Link>
      </div>
    </Shell>
  );
}

function Moved({ answers, lang }: { answers: Record<number, number>; lang: Lang }) {
  const t = copy(lang);
  const moves = useMemo(() => contributions(answers, []), [answers]);
  const [axis, setAxis] = useState<Axis>("e");
  if (Object.keys(answers).length === 0) return null;
  const list = moves[axis].slice(0, 4);
  return (
    <section className="panel mt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">{t.movedTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">{t.movedHelp}</p>
        </div>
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
              <span
                className="mr-1.5 inline-block size-2 rounded-full"
                style={{ background: AXIS_COLOR[a] }}
              />
              {META[a][lang]}
            </button>
          ))}
        </div>
      </div>
      {list.length === 0 ? (
        <p className="mt-5 text-sm text-muted">{t.noMoves}</p>
      ) : (
        <ol key={axis} className="mt-5 divide-y divide-line">
          {list.map((m) => {
            const toward = m.delta < 0 ? t.poles[axis][0] : t.poles[axis][1];
            return (
              <li
                key={m.question.id}
                className="grid animate-fade gap-2 py-4 sm:grid-cols-[1fr_auto] sm:gap-6"
              >
                <div>
                  <p>{lang === "en" ? m.question.en : m.question.it}</p>
                  <p className="mt-1 text-sm text-muted">
                    {t.youAnswered}: <span className="text-ink">{choiceLabel(m.answer, lang)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:justify-end">
                  <span
                    className="rounded-full px-3 py-1 text-sm font-medium tabular-nums"
                    style={{
                      color: AXIS_COLOR[axis],
                      background: `color-mix(in oklab, ${AXIS_COLOR[axis]} 14%, transparent)`,
                    }}
                  >
                    {m.delta > 0 ? "+" : ""}
                    {m.delta} {t.pts}
                  </span>
                  <span className="text-sm text-muted">→ {toward}</span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Nearest({ ranked, lang }: { ranked: ReturnType<typeof rankProfiles>; lang: Lang }) {
  const t = copy(lang);
  const [all, setAll] = useState(false);
  const list = all ? ranked : ranked.slice(0, 5);
  return (
    <div className="panel">
      <h2 className="font-display text-2xl">{t.nearestTitle}</h2>
      <p className="mt-2 text-sm text-muted">{t.nearestHelp}</p>
      <ol className="mt-5 flex flex-col gap-3">
        {list.map((r, i) => (
          <li key={r.profile.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className={i === 0 ? "font-medium" : ""}>
                <span className="mr-2 tabular-nums text-muted">{i + 1}.</span>
                {r.profile.name[lang]}
              </span>
              <span className="tabular-nums text-muted">{r.affinity}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-paper-2">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{
                  width: `${Math.max(2, r.affinity)}%`,
                  background: i === 0 ? "var(--color-accent-2)" : "var(--color-accent)",
                  opacity: i === 0 ? 1 : 0.55,
                }}
              />
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="mt-4 text-sm text-accent underline-offset-4 hover:underline"
        onClick={() => setAll(!all)}
      >
        {all ? t.fewerFamilies : t.allFamilies}
      </button>
    </div>
  );
}

function History({ pack, lang }: { pack: Pack; lang: Lang }) {
  const t = copy(lang);
  const items = [...pack.history].reverse();
  return (
    <section className="panel mt-6">
      <h2 className="font-display text-2xl">{t.historyTitle}</h2>
      <p className="mt-2 text-sm text-muted">{t.historyHelp}</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2 pr-3 font-medium">{t.when}</th>
              <th className="py-2 pr-3 font-medium">{t.profile}</th>
              {AXES.map((a) => (
                <th key={a} className="py-2 pr-3 font-medium" style={{ color: AXIS_COLOR[a] }}>
                  {a.toUpperCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((h) => {
              const on = h.id === pack.assessment.id;
              return (
                <tr key={h.id} className={`border-t border-line ${on ? "font-medium" : ""}`}>
                  <td className="py-2 pr-3 tabular-nums">
                    <Link to="/result" search={{ id: h.id }} className="hover:underline">
                      {new Date(h.createdAt).toLocaleDateString(lang === "it" ? "it-IT" : "en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Link>
                    {on ? <span className="ml-2 text-xs text-accent-2">· {t.current}</span> : null}
                  </td>
                  <td className="py-2 pr-3">
                    {profileById(h.profileId)?.short[lang] ?? h.profileId}
                  </td>
                  {AXES.map((a) => (
                    <td key={a} className="py-2 pr-3 tabular-nums">
                      {h[a] > 0 ? "+" : ""}
                      {h[a]}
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
    setUrl(`${window.location.origin}/p/${token}`);
    setCanShare(typeof navigator.share === "function");
  }, [token]);
  return (
    <div className="panel">
      <h2 className="font-display text-2xl">{t.shareTitle}</h2>
      <p className="mt-2 text-sm text-muted">{t.shareHelp}</p>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2">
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
    });
    setBusy(false);
    if (!res.ok) {
      setNote(res.error === "rated" ? t.alreadyRated : errText(res.error, lang));
      return;
    }
    setNote(t.ratingSaved);
    setPack({ ...pack, assessment: { ...row, rating, comment: comment.trim() || null } });
  };

  return (
    <div className="panel">
      <h2 className="font-display text-2xl">{t.rateTitle}</h2>
      <p className="mt-2 text-sm text-muted">{t.rateHelp}</p>
      <div className="mt-4 flex gap-1" role="radiogroup" aria-label={t.rateTitle}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={String(value)}
            aria-pressed={rating === value}
            disabled={locked}
            onClick={() => setRating(value)}
            className="inline-flex size-11 items-center justify-center rounded-full transition-transform hover:scale-110"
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
      <div className="mt-1 flex max-w-[15rem] justify-between text-xs text-muted">
        <span>{t.rate1}</span>
        <span>{t.rate5}</span>
      </div>
      {pack.commentsEnabled && !locked ? (
        <label className="mt-5 block text-sm">
          {t.commentLabel}
          <textarea
            className="mt-2"
            maxLength={280}
            value={comment}
            placeholder={t.commentPlaceholder}
            onChange={(event) => setComment(event.target.value)}
          />
          <span className="mt-1 block text-right text-xs tabular-nums text-muted">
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
        <p className="mt-4 text-sm text-muted">{note || t.alreadyRated}</p>
      )}
      {note && !locked ? <p className="mt-3 text-sm">{note}</p> : null}
    </div>
  );
}
