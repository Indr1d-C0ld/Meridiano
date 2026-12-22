import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Corners, Plate, Rule, roman } from "@/components/ornaments";
import { Shell } from "@/components/shell";
import { AXES, AXIS_COLOR, META, QUESTIONS, signed } from "@/lib/compass/bank";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";
import { TOPICS, type Topic } from "@/lib/compass/questions";
import { REPO_URL, pageMeta } from "@/lib/site";

export const Route = createFileRoute("/metodo")({
  head: ({ match }) => {
    const t = copy(match.context.lang);
    return {
      meta: pageMeta({
        title: `Meridiano · ${t.navMethod}`,
        description: t.methodLead,
        path: "metodo",
      }),
    };
  },
  component: MethodPage,
});

function MethodPage() {
  const { lang } = useLang();
  const t = copy(lang);
  const [topic, setTopic] = useState<Topic | "all">("all");
  const topics = useMemo(() => [...new Set(QUESTIONS.map((q) => q.topic))] as Topic[], []);
  const rows = topic === "all" ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic);
  const axisCards = [
    { id: "e" as const, text: t.axisEText },
    { id: "a" as const, text: t.axisAText },
    { id: "c" as const, text: t.axisCText },
    { id: "s" as const, text: t.axisSText },
  ];

  return (
    <Shell wide>
      <p className="kicker">{t.heroKicker}</p>
      <h1 className="mt-3 font-display text-[3rem] leading-none sm:text-[4rem]">{t.methodPage}</h1>
      <p className="mt-5 max-w-3xl text-[1.25rem] leading-relaxed">{t.methodLead}</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {axisCards.map((a) => (
          <li key={a.id} className="border-t-2 pt-3" style={{ borderColor: AXIS_COLOR[a.id] }}>
            <p className="font-display text-2xl" style={{ color: AXIS_COLOR[a.id] }}>
              {META[a.id][lang]}
            </p>
            <p className="mt-1 text-base">{a.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {t.methodBlocks.map(([title, body], i) => (
          <section key={title} id={`m-${i + 1}`} className="scroll-mt-28">
            <p className="font-display text-4xl leading-none text-accent-2">{roman(i + 1)}</p>
            <h2 className="mt-2 font-display text-[1.9rem]">{title}</h2>
            <p className="mt-2 text-[1.1rem] leading-relaxed">{body}</p>
          </section>
        ))}
      </div>

      <div className="panel relative mt-12 !p-7 text-center">
        <Corners color="var(--color-accent-2)" size={26} />
        <p className="text-[1.15rem]">
          <span className="sc">{t.license}.</span>{" "}
          <a href={REPO_URL} className="link" rel="noopener">
            {t.source}
          </a>{" "}
          ·{" "}
          <Link to="/atlante" className="link">
            {t.atlasTitle}
          </Link>
        </p>
      </div>

      <Rule className="mt-14" star />

      <Plate title={t.weightsTable} lead={t.weightNote} className="mt-10" />
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="kicker mr-1">{t.filterTopic}</span>
        <button
          type="button"
          className={`chip ${topic === "all" ? "!bg-ink !text-card" : ""}`}
          onClick={() => setTopic("all")}
        >
          {t.allTopics}
        </button>
        {topics.map((id) => (
          <button
            key={id}
            type="button"
            className={`chip ${topic === id ? "!bg-ink !text-card" : ""}`}
            onClick={() => setTopic(id)}
          >
            {TOPICS[id][lang]}
          </button>
        ))}
      </div>

      <div
        className="panel mt-5 overflow-x-auto !p-0"
        role="region"
        aria-label={t.weightsTable}
        tabIndex={0}
      >
        <table className="w-full min-w-[44rem] text-left">
          <thead className="sc text-muted">
            <tr className="border-b border-line">
              <th className="py-3 pl-5 pr-3 font-normal">#</th>
              <th className="py-3 pr-3 font-normal">
                {lang === "it" ? "Affermazione" : "Statement"}
              </th>
              <th className="py-3 pr-3 font-normal">{t.topic}</th>
              {AXES.map((a) => (
                <th
                  key={a}
                  className="py-3 pr-3 text-center font-normal"
                  style={{ color: AXIS_COLOR[a] }}
                >
                  {META[a][lang].slice(0, 3)}.
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((q) => (
              <tr key={q.id} className="border-t border-line/70 align-top">
                <td className="py-2.5 pl-5 pr-3 tabular-nums text-muted">
                  {q.id}
                  {q.core ? (
                    <span className="ml-1 text-accent-2" title={t.coreMark}>
                      ✦
                    </span>
                  ) : null}
                </td>
                <td className="py-2.5 pr-3">{lang === "en" ? q.en : q.it}</td>
                <td className="py-2.5 pr-3 text-base italic text-muted">{TOPICS[q.topic][lang]}</td>
                {AXES.map((a) => (
                  <td
                    key={a}
                    className="py-2.5 pr-3 text-center tabular-nums"
                    style={{ color: q.w[a] === 0 ? "var(--color-line)" : AXIS_COLOR[a] }}
                  >
                    {q.w[a] === 0 ? "·" : signed(q.w[a])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted">
        <span className="text-accent-2">✦</span> {t.coreMark}
      </p>
    </Shell>
  );
}
