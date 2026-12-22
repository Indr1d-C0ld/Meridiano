import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Compass, Map as MapIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHOICES, routeQuestions, type Mode } from "@/lib/compass/bank";
import { getHomeData, recordStep, submitAssessment } from "@/lib/compass/fns";
import { resetSteps, takeNewSteps } from "@/lib/compass/funnel";
import { copy, errText } from "@/lib/compass/i18n";
import { useLang, visitorKey } from "@/lib/compass/lang";
import { pageMeta } from "@/lib/site";
import { TOPICS } from "@/lib/compass/questions";
import { Corners, roman } from "@/components/ornaments";
import { Pending, Shell } from "@/components/shell";

const DRAFT = "meridiano-draft";
const AUTO = "meridiano-auto";

type Search = { mode?: Mode };

export const Route = createFileRoute("/quiz")({
  validateSearch: (search: Record<string, unknown>): Search =>
    search.mode === "rapido" || search.mode === "completo" ? { mode: search.mode } : {},
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  head: ({ match }) => ({
    meta: pageMeta({
      title: `Meridiano · ${copy(match.context.lang).navQuiz}`,
      path: "quiz",
    }),
  }),
  component: QuizPage,
});

/** Marker sizes for the five-point scale: large at the ends, small in the middle. */
const DOT = ["size-14", "size-11", "size-8", "size-11", "size-14"];

function readDraft(): { answers: Record<number, number>; index: number; mode: Mode | null } {
  try {
    const raw = sessionStorage.getItem(DRAFT);
    if (!raw) return { answers: {}, index: 0, mode: null };
    const parsed = JSON.parse(raw) as {
      answers?: Record<string, number>;
      index?: number;
      mode?: string;
    };
    const answers: Record<number, number> = {};
    for (const [key, value] of Object.entries(parsed.answers ?? {})) {
      if (value === -2 || value === -1 || value === 0 || value === 1 || value === 2) {
        answers[Number(key)] = value;
      }
    }
    const mode = parsed.mode === "rapido" || parsed.mode === "completo" ? parsed.mode : null;
    return { answers, index: typeof parsed.index === "number" ? parsed.index : 0, mode };
  } catch {
    sessionStorage.removeItem(DRAFT);
    return { answers: {}, index: 0, mode: null };
  }
}

function QuizPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const { lang } = useLang();
  const t = copy(lang);
  const [booted, setBooted] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const [seed, setSeed] = useState<{ answers: Record<number, number>; index: number }>({
    answers: {},
    index: 0,
  });

  useEffect(() => {
    const draft = readDraft();
    const chosen = search.mode ?? draft.mode;
    if (chosen) {
      // Answers carry over between routes: the statements are shared.
      const qs = routeQuestions(chosen, data.settings.disabled);
      const sameRoute = draft.mode === chosen;
      const firstOpen = qs.findIndex((q) => draft.answers[q.id] == null);
      setSeed({
        answers: draft.answers,
        index: sameRoute ? draft.index : Math.max(0, firstOpen),
      });
    }
    setMode(chosen);
    setBooted(true);
  }, [search.mode, data.settings.disabled]);

  if (!data.settings.quizOpen) {
    return (
      <Shell>
        <h1 className="font-display text-5xl">{t.quizClosed}</h1>
        <p className="mt-4 max-w-xl text-muted">
          {lang === "en" ? data.settings.welcomeEn : data.settings.welcomeIt}
        </p>
      </Shell>
    );
  }

  if (!booted) {
    return (
      <Shell>
        <Pending />
      </Shell>
    );
  }

  if (!mode) return <ChooseRoute />;

  return <Questionnaire key={mode} mode={mode} seed={seed} disabled={data.settings.disabled} />;
}

function ChooseRoute() {
  const { lang } = useLang();
  const t = copy(lang);
  return (
    <Shell>
      <div className="panel relative mx-auto max-w-3xl animate-rise !p-8 text-center sm:!p-12">
        <Corners />
        <p className="kicker">{t.heroKicker}</p>
        <h1 className="mt-3 font-display text-5xl">{t.modeTitle}</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">{t.modeLead}</p>
        <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
          {(
            [
              ["rapido", t.modeQuick, t.modeQuickMeta, <Compass key="c" className="size-5" />],
              ["completo", t.modeFull, t.modeFullMeta, <MapIcon key="m" className="size-5" />],
            ] as const
          ).map(([id, title, meta, icon]) => (
            <Link
              key={id}
              to="/quiz"
              search={{ mode: id }}
              className={`group flex items-center gap-4 border px-5 py-4 transition-colors ${
                id === "completo"
                  ? "border-ink bg-ink text-card hover:border-accent-2 hover:bg-accent-2"
                  : "border-line bg-card/70 hover:border-ink"
              }`}
            >
              {icon}
              <span className="flex-1">
                <span className="sc block text-[1.15rem]">{title}</span>
                <span
                  className={`block text-[0.98rem] ${id === "completo" ? "text-card/75" : "text-muted"}`}
                >
                  {meta}
                </span>
              </span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function Questionnaire({
  mode,
  seed,
  disabled,
}: {
  mode: Mode;
  seed: { answers: Record<number, number>; index: number };
  disabled: number[];
}) {
  const navigate = useNavigate();
  const { lang } = useLang();
  const t = copy(lang);
  const questions = useMemo(() => routeQuestions(mode, disabled), [mode, disabled]);
  const [index, setIndex] = useState(seed.index);
  const [answers, setAnswers] = useState<Record<number, number>>(seed.answers);
  const [auto, setAuto] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setAuto(localStorage.getItem(AUTO) !== "0");
  }, []);

  useEffect(() => {
    sessionStorage.setItem(DRAFT, JSON.stringify({ answers, index, mode }));
  }, [answers, index, mode]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const safeIndex = Math.min(index, Math.max(questions.length - 1, 0));
  const question = questions[safeIndex];
  const done = questions.filter((q) => answers[q.id] != null).length;

  const choose = useCallback(
    (value: number) => {
      if (!question) return;
      setAnswers((prev) => ({ ...prev, [question.id]: value }));
      setError("");
      const reachedNow = answers[question.id] == null ? done + 1 : done;
      const steps = navigator.webdriver ? [] : takeNewSteps(mode, reachedNow, questions.length);
      // Only a counter: if it fails, the questionnaire goes on.
      if (steps.length) void recordStep({ data: { mode, steps } }).catch(() => undefined);
      if (timer.current) window.clearTimeout(timer.current);
      if (auto && safeIndex < questions.length - 1) {
        timer.current = window.setTimeout(() => setIndex(safeIndex + 1), 340);
      }
    },
    [question, auto, safeIndex, questions.length, answers, done, mode],
  );

  // Each statement replaces the previous one: move focus there, so screen readers
  // announce it and Tab leads to its scale.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(safeIndex);
  useEffect(() => {
    if (shown.current === safeIndex) return;
    shown.current = safeIndex;
    heading.current?.focus({ preventScroll: true });
  }, [safeIndex]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
        return;
      if (event.key === "ArrowLeft")
        setIndex((i) => Math.max(0, Math.min(i, questions.length - 1) - 1));
      if (event.key === "ArrowRight" && question && answers[question.id] != null) {
        setIndex((i) => Math.min(questions.length - 1, i + 1));
      }
      const n = Number(event.key);
      if (n >= 1 && n <= 5) choose(CHOICES[n - 1].value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [questions.length, question, answers, choose]);

  if (!question) {
    return (
      <Shell>
        <Pending />
      </Shell>
    );
  }

  const selected = answers[question.id];
  const last = safeIndex === questions.length - 1;
  const allDone = done === questions.length;
  // Sixty waypoints must fit a phone: smaller marks there.
  const mark = questions.length > 30 ? "size-[4px] sm:size-[7px]" : "size-[7px]";

  const submit = async () => {
    setBusy(true);
    setError("");
    const missing = questions.findIndex((item) => answers[item.id] == null);
    if (missing >= 0) {
      setIndex(missing);
      setBusy(false);
      return;
    }
    const payload: Record<string, number> = {};
    for (const item of questions) payload[String(item.id)] = answers[item.id];
    const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    const res = await submitAssessment({
      data: { answers: payload, lang, visitorKey: visitorKey(), device, mode },
    }).catch(() => ({ ok: false as const, error: "network" }));
    setBusy(false);
    if (!res.ok) {
      setError(errText(res.error, lang));
      return;
    }
    sessionStorage.removeItem(DRAFT);
    resetSteps();
    await navigate({ to: "/result", search: { id: res.id } });
  };

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="kicker">
          {t.plate} <span className="text-ink">{roman(safeIndex + 1)}</span>
          <span className="mx-2 opacity-50">·</span>
          <span className="tabular-nums">
            {safeIndex + 1} / {questions.length}
          </span>
          <span className="mx-2 opacity-50">·</span>
          {mode === "rapido" ? t.modeQuick : t.modeFull}
        </p>
        <div className="flex items-center gap-4">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-base text-muted">
            <input
              type="checkbox"
              className="size-4 accent-[var(--color-accent-2)]"
              checked={auto}
              onChange={(e) => {
                setAuto(e.target.checked);
                localStorage.setItem(AUTO, e.target.checked ? "1" : "0");
              }}
            />
            {t.autoAdvance}
          </label>
          <Link
            to="/quiz"
            search={{ mode: mode === "rapido" ? "completo" : "rapido" }}
            className="text-base text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            {t.changeRoute}
          </Link>
        </div>
      </div>

      {/* the route: one waypoint per statement, each jumps to it */}
      <div className="relative mt-5" role="group" aria-label={t.jumpTo}>
        <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        <div className="relative flex items-center justify-between">
          {questions.map((q, i) => {
            const answered = answers[q.id] != null;
            const here = i === safeIndex;
            return (
              <button
                key={q.id}
                type="button"
                aria-label={`${t.jumpTo} ${i + 1}`}
                aria-current={here ? "step" : undefined}
                onClick={() => setIndex(i)}
                className="group flex h-7 min-w-0 flex-1 items-center justify-center"
              >
                <span
                  className={`block rotate-45 border transition-all ${
                    here
                      ? "size-3 shrink-0 border-accent-2 bg-accent-2"
                      : answered
                        ? `${mark} border-ink bg-ink group-hover:scale-150`
                        : `${mark} border-line bg-paper group-hover:border-ink`
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-1 text-sm tabular-nums text-muted">
        {done}/{questions.length} {t.answered}
      </p>

      <div key={question.id} className="animate-rise">
        <p className="sc mt-10 text-[1.02rem] text-accent-2">
          {t.topic}: {TOPICS[question.topic][lang]}
        </p>
        <h1
          id="affermazione"
          ref={heading}
          tabIndex={-1}
          className="mt-3 min-h-[7.5rem] max-w-3xl font-display outline-none text-[2.05rem] leading-[1.18] sm:text-[2.75rem]"
        >
          {lang === "en" ? question.en : question.it}
        </h1>

        {/* desktop: a visual five-point scale */}
        <div className="mt-10 hidden sm:block" role="radiogroup" aria-labelledby="affermazione">
          <div className="relative flex items-center justify-between px-2">
            <span className="absolute left-12 right-12 top-1/2 h-px bg-ink/40" />
            {CHOICES.map((choice, i) => {
              const on = selected === choice.value;
              const tone =
                choice.value < 0
                  ? "var(--color-accent-2)"
                  : choice.value > 0
                    ? "var(--color-accent)"
                    : "var(--color-muted)";
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={choice[lang]}
                  onClick={() => choose(choice.value)}
                  className="relative flex w-24 justify-center"
                >
                  <span
                    className={`${DOT[i]} relative flex items-center justify-center rounded-full border-2 transition-all duration-200 hover:scale-110`}
                    style={{
                      borderColor: tone,
                      background: on ? tone : "var(--color-card)",
                      boxShadow: on ? `0 0 0 5px var(--color-paper), 0 0 0 6px ${tone}` : undefined,
                    }}
                  >
                    {on ? (
                      <svg viewBox="-10 -10 20 20" className="size-1/2">
                        <path
                          d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z"
                          fill="var(--color-card)"
                        />
                      </svg>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex justify-between px-2 text-base">
            {CHOICES.map((choice, i) => (
              <span
                key={choice.value}
                className={`w-24 text-center leading-tight ${selected === choice.value ? "text-ink" : "text-muted"}`}
              >
                <span className="sc block text-sm">{roman(i + 1)}</span>
                {choice[lang]}
              </span>
            ))}
          </div>
        </div>

        {/* mobile: big stacked buttons */}
        <div
          className="mt-8 grid gap-2.5 sm:hidden"
          role="radiogroup"
          aria-labelledby="affermazione"
        >
          {CHOICES.map((choice) => {
            const on = selected === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => choose(choice.value)}
                className={`min-h-13 border px-4 py-3 text-left text-[1.1rem] transition-colors ${
                  on ? "border-ink bg-ink text-card" : "border-line bg-card/80 text-ink"
                }`}
              >
                {choice[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <p className="mt-4 text-accent-2" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost"
          disabled={safeIndex === 0 || busy}
          onClick={() => setIndex(safeIndex - 1)}
        >
          <ArrowLeft className="size-4" />
          {t.back}
        </button>
        {last || allDone ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!allDone || busy}
            onClick={() => void submit()}
          >
            {busy ? t.saving : t.seeVerdict}
            <ArrowRight className="size-4" />
          </button>
        ) : null}
        {!last ? (
          <button
            type="button"
            className="btn btn-ghost"
            disabled={selected == null}
            onClick={() => setIndex(safeIndex + 1)}
          >
            {t.next}
            <ArrowRight className="size-4" />
          </button>
        ) : null}
        <span className="ml-auto hidden text-sm text-muted md:inline">{t.keysHint}</span>
      </div>
      {allDone ? (
        <p className="mt-4 max-w-2xl text-base text-muted">
          {t.privacyNote}{" "}
          <Link to="/metodo" hash="m-6" className="link">
            {t.privacyMore}
          </Link>
        </p>
      ) : null}
    </Shell>
  );
}
