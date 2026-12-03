import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHOICES, enabledQuestions } from "@/lib/compass/bank";
import { getHomeData, submitAssessment } from "@/lib/compass/fns";
import { copy, errText } from "@/lib/compass/i18n";
import { useLang, visitorKey } from "@/lib/compass/lang";
import { Pending, Shell } from "@/components/shell";

const DRAFT = "meridiano-draft";
const AUTO = "meridiano-auto";

export const Route = createFileRoute("/quiz")({
  loader: () => getHomeData(),
  pendingComponent: () => (
    <Shell>
      <Pending />
    </Shell>
  ),
  component: QuizPage,
});

/** Dot sizes for the five-point scale: large at the ends, small in the middle. */
const DOT = ["size-14", "size-11", "size-8", "size-11", "size-14"];

function QuizPage() {
  const data = Route.useLoaderData();
  const navigate = useNavigate();
  const { lang } = useLang();
  const t = copy(lang);
  const questions = useMemo(
    () => enabledQuestions(data.settings.disabled),
    [data.settings.disabled],
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(DRAFT);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { answers?: Record<string, number>; index?: number };
        const next: Record<number, number> = {};
        for (const [key, value] of Object.entries(parsed.answers ?? {})) {
          if (value === -2 || value === -1 || value === 0 || value === 1 || value === 2) {
            next[Number(key)] = value;
          }
        }
        setAnswers(next);
        setIndex(typeof parsed.index === "number" ? parsed.index : 0);
      } catch {
        sessionStorage.removeItem(DRAFT);
      }
    }
    setAuto(localStorage.getItem(AUTO) !== "0");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(DRAFT, JSON.stringify({ answers, index }));
  }, [answers, index, ready]);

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
      if (timer.current) window.clearTimeout(timer.current);
      if (auto && safeIndex < questions.length - 1) {
        timer.current = window.setTimeout(() => setIndex(safeIndex + 1), 320);
      }
    },
    [question, auto, safeIndex, questions.length],
  );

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

  if (!data.settings.quizOpen) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">{t.quizClosed}</h1>
        <p className="mt-4 max-w-xl text-muted">
          {lang === "en" ? data.settings.welcomeEn : data.settings.welcomeIt}
        </p>
      </Shell>
    );
  }

  if (!ready || !question) {
    return (
      <Shell>
        <Pending />
      </Shell>
    );
  }

  const selected = answers[question.id];
  const last = safeIndex === questions.length - 1;
  const allDone = done === questions.length;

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
      data: { answers: payload, lang, visitorKey: visitorKey(), device },
    });
    setBusy(false);
    if (!res.ok) {
      setError(errText(res.error, lang));
      return;
    }
    sessionStorage.removeItem(DRAFT);
    await navigate({ to: "/result", search: { id: res.id } });
  };

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="kicker">
          {t.questionOf} <span className="text-ink tabular-nums">{safeIndex + 1}</span> {t.of}{" "}
          {questions.length}
        </p>
        <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            className="size-4 accent-[var(--color-accent)]"
            checked={auto}
            onChange={(e) => {
              setAuto(e.target.checked);
              localStorage.setItem(AUTO, e.target.checked ? "1" : "0");
            }}
          />
          {t.autoAdvance}
        </label>
      </div>

      {/* segmented progress — every segment jumps to its question */}
      <div className="mt-4 flex gap-1" aria-label={t.jumpTo}>
        {questions.map((q, i) => {
          const answered = answers[q.id] != null;
          return (
            <button
              key={q.id}
              type="button"
              aria-label={`${t.jumpTo} ${i + 1}`}
              onClick={() => setIndex(i)}
              className="group flex h-6 flex-1 items-center"
            >
              <span
                className={`h-1.5 w-full rounded-full transition-colors ${
                  i === safeIndex
                    ? "bg-accent-2"
                    : answered
                      ? "bg-ink/70 group-hover:bg-ink"
                      : "bg-paper-2 group-hover:bg-line"
                }`}
              />
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-xs tabular-nums text-muted">
        {done}/{questions.length} {t.answered}
      </p>

      <div key={question.id} className="animate-rise">
        <h1 className="mt-10 min-h-[6.5rem] max-w-3xl font-display text-[1.9rem] leading-snug sm:text-[2.6rem] sm:leading-tight">
          {lang === "en" ? question.en : question.it}
        </h1>

        {/* desktop: a visual Likert scale */}
        <div className="mt-10 hidden sm:block" role="radiogroup">
          <div className="relative flex items-center justify-between px-2">
            <span className="absolute left-10 right-10 top-1/2 h-px bg-line" />
            {CHOICES.map((choice, i) => {
              const on = selected === choice.value;
              const tone =
                choice.value < 0
                  ? "var(--color-axis-e)"
                  : choice.value > 0
                    ? "var(--color-axis-a)"
                    : "var(--color-muted)";
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={choice[lang]}
                  onClick={() => choose(choice.value)}
                  className="relative flex w-20 justify-center"
                >
                  <span
                    className={`${DOT[i]} rounded-full border-2 transition-all duration-200 hover:scale-110`}
                    style={{
                      borderColor: tone,
                      background: on ? tone : "var(--color-card)",
                      boxShadow: on
                        ? `0 0 0 6px color-mix(in oklab, ${tone} 18%, transparent)`
                        : undefined,
                    }}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex justify-between px-2 text-sm">
            {CHOICES.map((choice, i) => (
              <span
                key={choice.value}
                className={`w-20 text-center leading-tight ${selected === choice.value ? "font-medium text-ink" : "text-muted"}`}
              >
                <span className="block text-xs tabular-nums opacity-60">{i + 1}</span>
                {choice[lang]}
              </span>
            ))}
          </div>
        </div>

        {/* mobile: big stacked buttons */}
        <div className="mt-8 grid gap-2.5 sm:hidden" role="radiogroup">
          {CHOICES.map((choice) => {
            const on = selected === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => choose(choice.value)}
                className={`min-h-13 rounded-2xl border px-4 py-3 text-left text-base transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-line bg-card text-ink"
                }`}
              >
                {choice[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {error ? <p className="mt-4 text-sm text-accent-2">{error}</p> : null}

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
        <span className="ml-auto hidden text-xs text-muted md:inline">{t.keysHint}</span>
      </div>
    </Shell>
  );
}
