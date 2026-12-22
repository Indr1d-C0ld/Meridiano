import { Link, type ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Corners } from "@/components/ornaments";
import { Mark, Shell } from "@/components/shell";
import { copy } from "@/lib/compass/i18n";
import { useLang } from "@/lib/compass/lang";

/** A cartouche for the pages that are not on the chart. */
function Cartouche({
  kicker,
  title,
  text,
  children,
}: {
  kicker: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  const { lang } = useLang();
  const t = copy(lang);
  return (
    <Shell>
      <section className="panel relative mx-auto max-w-2xl animate-rise !px-7 !py-12 text-center sm:!px-12">
        <Corners />
        <Mark className="mx-auto size-20 rotate-[24deg]" />
        <p className="kicker mt-6">{kicker}</p>
        <h1 className="mt-3 font-display text-[2.4rem] leading-tight sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-md text-[1.15rem] text-muted">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {children}
          <Link to="/" className="btn btn-ghost">
            {t.backHome}
          </Link>
        </div>
      </section>
    </Shell>
  );
}

export function NotFoundComponent() {
  const { lang } = useLang();
  const t = copy(lang);
  return (
    <Cartouche kicker="404" title={t.notFoundTitle} text={t.notFoundText}>
      <Link to="/quiz" className="btn btn-primary">
        {t.start}
      </Link>
    </Cartouche>
  );
}

export function SharedMissing() {
  const { lang } = useLang();
  const t = copy(lang);
  return (
    <Cartouche kicker={t.sharedKicker} title={t.notFoundTitle} text={t.sharedMissing}>
      <Link to="/quiz" className="btn btn-primary">
        {t.start}
      </Link>
    </Cartouche>
  );
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const { lang } = useLang();
  const t = copy(lang);
  return (
    <Cartouche kicker={t.errorKicker} title={t.errorTitle} text={t.errorText}>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
        {t.errorRetry}
      </button>
      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="w-full overflow-x-auto text-left text-sm">{error.message}</pre>
      ) : null}
    </Cartouche>
  );
}
