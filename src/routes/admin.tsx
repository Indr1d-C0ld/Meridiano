import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { QUESTIONS, profileById } from "@/lib/compass/bank";
import {
  exportAssessments,
  getAdminData,
  getHomeData,
  moderateComment,
  updateSettings,
} from "@/lib/compass/fns";
import { STEPS } from "@/lib/compass/funnel";
import { copy, errText } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";
import { pageMeta } from "@/lib/site";
import { Shell } from "@/components/shell";

const CODE_KEY = "meridiano-admin";

type AdminData = Extract<Awaited<ReturnType<typeof getAdminData>>, { ok: true }>;
type Tab = "overview" | "mod" | "access" | "settings";

export const Route = createFileRoute("/admin")({
  loader: () => getHomeData(),
  head: ({ match }) => ({
    meta: pageMeta({
      title: `Meridiano · ${copy(match.context.lang).navAdmin}`,
      path: "admin",
      hidden: true,
    }),
  }),
  component: AdminPage,
});

function AdminPage() {
  const boot = Route.useLoaderData();
  const { lang } = useLang();
  const t = copy(lang);
  const [code, setCode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [busy, setBusy] = useState(false);

  const load = async (nextCode: string) => {
    setBusy(true);
    setError("");
    const res = await getAdminData({ data: { code: nextCode } });
    setBusy(false);
    if (!res.ok) {
      setAuthed(false);
      setData(null);
      sessionStorage.removeItem(CODE_KEY);
      setError(errText(res.error, lang));
      return;
    }
    sessionStorage.setItem(CODE_KEY, nextCode);
    setCode(nextCode);
    setAuthed(true);
    setData(res);
  };

  const downloadCsv = async () => {
    setBusy(true);
    const res = await exportAssessments({ data: { code } });
    setBusy(false);
    if (!res.ok) {
      setError(errText(res.error, lang));
      return;
    }
    const blob = new Blob(["\ufeff" + res.csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `meridiano-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(CODE_KEY);
    if (saved) void load(saved);
    // load identity is local; only the saved code matters on entry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Shell>
      <p className="text-xs uppercase tracking-widest text-muted">{t.navAdmin}</p>
      <h1 className="mt-3 font-display text-4xl">{t.adminTitle}</h1>
      <p className="mt-4 max-w-2xl text-muted">{t.adminLead}</p>

      {!authed || !data ? (
        <form
          className="panel mt-8 max-w-md"
          onSubmit={(event) => {
            event.preventDefault();
            void load(code);
          }}
        >
          <label className="text-sm">
            {t.adminCode}
            <input
              className="mt-2"
              type="password"
              autoComplete="off"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </label>
          {boot.settings.hintCode ? (
            <p className="mt-3 text-sm text-muted">
              {t.adminHint}: <span className="font-medium text-ink">{boot.settings.hintCode}</span>
            </p>
          ) : null}
          {error ? (
            <p className="mt-3 text-sm text-accent-2" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary mt-4" disabled={busy || code.length < 4}>
            {t.adminEnter}
          </button>
        </form>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <div role="tablist" className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["overview", t.tabOverview],
                  ["mod", t.tabMod],
                  ["access", t.tabAccess],
                  ["settings", t.tabSettings],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`sc min-h-11 border-b-2 px-4 transition-colors ${
                    tab === id
                      ? "border-accent-2 text-ink"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-ghost ml-auto"
              disabled={busy}
              onClick={() => void downloadCsv()}
            >
              <Download className="size-4" />
              {t.exportCsv}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                sessionStorage.removeItem(CODE_KEY);
                setAuthed(false);
                setData(null);
                setCode("");
              }}
            >
              {t.adminOut}
            </button>
          </div>
          {tab === "overview" ? <Overview data={data} lang={lang} /> : null}
          {tab === "mod" ? (
            <Moderation data={data} lang={lang} code={code} onChange={() => void load(code)} />
          ) : null}
          {tab === "access" ? <Access data={data} lang={lang} /> : null}
          {tab === "settings" ? (
            <Settings
              data={data}
              lang={lang}
              code={code}
              onSaved={(next) => void load(next ?? code)}
            />
          ) : null}
        </>
      )}
    </Shell>
  );
}

function Overview({ data, lang }: { data: AdminData; lang: "it" | "en" }) {
  const t = copy(lang);
  return (
    <div className="mt-6">
      <dl className="grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-4">
        <Cell label={t.todayVisits} value={String(data.todayVisits)} />
        <Cell label={t.todayPeople} value={String(data.todayPeople)} />
        <Cell label={t.totalVisits} value={String(data.totalVisits)} />
        <Cell label={t.kpiTotal} value={String(data.stats.total)} />
      </dl>
      <Funnel data={data} lang={lang} />
      <h2 className="mt-8 font-display text-2xl">{t.recentResults}</h2>
      <div className="mt-3 overflow-x-auto" role="region" aria-label={t.recentResults} tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-2 pr-3 font-medium">{t.when}</th>
              <th className="py-2 pr-3 font-medium">{t.profile}</th>
              <th className="py-2 pr-3 font-medium">{t.scores}</th>
              <th className="py-2 pr-3 font-medium">{t.confidence}</th>
              <th className="py-2 font-medium">{t.visitor}</th>
            </tr>
          </thead>
          <tbody>
            {data.recentResults.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="py-2 pr-3 tabular-nums">{when(row.createdAt, lang)}</td>
                <td className="py-2 pr-3">
                  {profileById(row.profileId)?.short[lang] ?? row.profileId}
                </td>
                <td className="py-2 pr-3 tabular-nums">
                  {row.e} · {row.a} · {row.c} · {row.s}
                </td>
                <td className="py-2 pr-3 tabular-nums">{row.confidence}</td>
                <td className="py-2 tabular-nums text-muted">{row.visitor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** How far the questionnaires got, per route, against those who gave a first answer. */
function Funnel({ data, lang }: { data: AdminData; lang: "it" | "en" }) {
  const t = copy(lang);
  const rows = data.funnel.filter((row) => STEPS.some((step) => row.steps[step] > 0));
  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl">{t.funnelTitle}</h2>
      <p className="mt-1 text-sm text-muted">{t.funnelHelp}</p>
      {rows.length === 0 ? <p className="mt-3 text-sm text-muted">{t.funnelEmpty}</p> : null}
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        {rows.map((row) => {
          const top = Math.max(...STEPS.map((step) => row.steps[step]));
          return (
            <div key={row.mode} className="panel">
              <h3 className="sc text-lg">{row.mode === "rapido" ? t.modeQuick : t.modeFull}</h3>
              <ol className="mt-3 flex flex-col gap-2 text-sm">
                {STEPS.map((step) => {
                  const n = row.steps[step];
                  const share = Math.round((n / top) * 100);
                  return (
                    <li key={step} className="grid grid-cols-[7rem_1fr_5rem] items-center gap-3">
                      <span>
                        {step === 0 ? t.funnelStart : step === 100 ? t.funnelEnd : `${step}%`}
                      </span>
                      <span className="h-2.5 border border-ink/50">
                        <span
                          className="block h-full bg-accent"
                          style={{ width: `${share}%`, opacity: step === 100 ? 1 : 0.7 }}
                        />
                      </span>
                      <span className="text-right tabular-nums text-muted">
                        {n} · {share}%
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Moderation({
  data,
  lang,
  code,
  onChange,
}: {
  data: AdminData;
  lang: "it" | "en";
  code: string;
  onChange: () => void;
}) {
  const t = copy(lang);
  const label = (status: string) =>
    status === "visible"
      ? t.visible
      : status === "hidden"
        ? t.hidden
        : status === "pending"
          ? t.pending
          : t.none;
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {data.queue.length === 0 ? <li className="text-sm text-muted">{t.noComments}</li> : null}
      {data.queue.map((row) => (
        <li key={row.id} className="panel">
          <p>{row.comment}</p>
          <p className="mt-2 text-xs text-muted">
            {label(row.status)} · {profileById(row.profileId)?.short[lang] ?? row.profileId}
            {row.rating ? ` · ${row.rating}/5` : ""} · {when(row.createdAt, lang)}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                void moderateComment({ data: { code, id: row.id, status: "visible" } }).then(
                  onChange,
                );
              }}
            >
              {t.show}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                void moderateComment({ data: { code, id: row.id, status: "hidden" } }).then(
                  onChange,
                );
              }}
            >
              {t.hide}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Access({ data, lang }: { data: AdminData; lang: "it" | "en" }) {
  const t = copy(lang);
  return (
    <div className="mt-6 overflow-x-auto" role="region" aria-label={t.tabAccess} tabIndex={0}>
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="text-muted">
          <tr>
            <th className="py-2 pr-3 font-medium">{t.when}</th>
            <th className="py-2 pr-3 font-medium">{t.path}</th>
            <th className="py-2 pr-3 font-medium">{t.device}</th>
            <th className="py-2 font-medium">{t.visitor}</th>
          </tr>
        </thead>
        <tbody>
          {data.recentVisits.map((row, index) => (
            <tr key={`${row.createdAt}-${index}`} className="border-t border-line">
              <td className="py-2 pr-3 tabular-nums">{when(row.createdAt, lang)}</td>
              <td className="py-2 pr-3">{row.path}</td>
              <td className="py-2 pr-3">{row.device === "mobile" ? t.mobile : t.desktop}</td>
              <td className="py-2 tabular-nums text-muted">
                {row.visitor} · {row.lang.toUpperCase()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Settings({
  data,
  lang,
  code,
  onSaved,
}: {
  data: AdminData;
  lang: "it" | "en";
  code: string;
  onSaved: (nextCode?: string) => void;
}) {
  const t = copy(lang);
  const s = data.settings;
  const [quizOpen, setQuizOpen] = useState(s.quizOpen);
  const [commentsEnabled, setCommentsEnabled] = useState(s.commentsEnabled);
  const [premoderate, setPremoderate] = useState(s.premoderate);
  const [statsPublic, setStatsPublic] = useState(s.statsPublic);
  const [showFigures, setShowFigures] = useState(s.showFigures);
  const [defaultLang, setDefaultLang] = useState(s.defaultLang);
  const [welcomeIt, setWelcomeIt] = useState(s.welcomeIt);
  const [welcomeEn, setWelcomeEn] = useState(s.welcomeEn);
  const [disabled, setDisabled] = useState<number[]>(s.disabled);
  const [newCode, setNewCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setNote("");
    const res = await updateSettings({
      data: {
        code,
        commentsEnabled,
        premoderate,
        statsPublic,
        quizOpen,
        showFigures,
        defaultLang,
        welcomeIt,
        welcomeEn,
        disabled,
        newCode,
      },
    });
    setBusy(false);
    if (!res.ok) {
      setNote(errText(res.error, lang));
      return;
    }
    setNote(t.saved);
    const next = res.codeChanged ? newCode : undefined;
    if (next) sessionStorage.setItem(CODE_KEY, next);
    setNewCode("");
    onSaved(next);
  };

  return (
    <div className="mt-6 max-w-3xl">
      <p className="text-sm text-muted">{t.settingsLead}</p>
      <div className="mt-4 flex flex-col">
        <Toggle label={t.quizOpen} checked={quizOpen} onChange={setQuizOpen} />
        <Toggle label={t.commentsOn} checked={commentsEnabled} onChange={setCommentsEnabled} />
        <Toggle label={t.premoderate} checked={premoderate} onChange={setPremoderate} />
        <Toggle label={t.statsPublic} checked={statsPublic} onChange={setStatsPublic} />
        <Toggle label={t.showFigures} checked={showFigures} onChange={setShowFigures} />
      </div>
      <label className="mt-5 block text-sm">
        {t.defaultLang}
        <select
          className="mt-2"
          value={defaultLang}
          onChange={(event) => setDefaultLang(event.target.value === "en" ? "en" : "it")}
        >
          <option value="it">Italiano</option>
          <option value="en">English</option>
        </select>
      </label>
      <label className="mt-4 block text-sm">
        {t.welcomeIt}
        <textarea
          className="mt-2"
          value={welcomeIt}
          onChange={(event) => setWelcomeIt(event.target.value)}
        />
      </label>
      <label className="mt-4 block text-sm">
        {t.welcomeEn}
        <textarea
          className="mt-2"
          value={welcomeEn}
          onChange={(event) => setWelcomeEn(event.target.value)}
        />
      </label>
      <h2 className="mt-8 font-display text-2xl">{t.questionsOn}</h2>
      <ul className="mt-3">
        {QUESTIONS.map((q) => {
          const on = !disabled.includes(q.id);
          return (
            <li key={q.id} className="border-b border-line">
              <label className="flex min-h-11 items-start gap-3 py-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-ink"
                  checked={on}
                  onChange={() =>
                    setDisabled((prev) => (on ? [...prev, q.id] : prev.filter((id) => id !== q.id)))
                  }
                />
                <span>
                  <span className="mr-2 tabular-nums text-muted">
                    {q.id}
                    {q.core ? <span className="text-accent-2"> ✦</span> : null}
                  </span>
                  {lang === "en" ? q.en : q.it}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {s.codeFromEnv ? (
        <p className="mt-6 text-sm text-muted">{t.adminEnvNote}</p>
      ) : (
        <label className="mt-6 block text-sm">
          {t.newCode}
          <input
            className="mt-2"
            type="password"
            autoComplete="new-password"
            value={newCode}
            onChange={(event) => setNewCode(event.target.value)}
          />
        </label>
      )}
      {note ? <p className="mt-4 text-sm">{note}</p> : null}
      <button
        type="button"
        className="btn btn-primary mt-4"
        disabled={busy}
        onClick={() => void save()}
      >
        {t.save}
      </button>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-4 border-b border-line py-2 text-sm">
      <span>{label}</span>
      <input
        type="checkbox"
        className="size-5 accent-ink"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-4 py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl tabular-nums">{value}</dd>
    </div>
  );
}

function when(iso: string, lang: "it" | "en") {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
