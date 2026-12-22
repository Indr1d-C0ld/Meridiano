import { Link, useRouterState } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { copy } from "@/lib/compass/i18n";
import { readLast } from "@/lib/compass/last";
import { useLang, visitKey } from "@/lib/compass/lang";
import { recordVisit } from "@/lib/compass/fns";
import { REPO_URL, VERSION } from "@/lib/site";

const THEME_KEY = "meridiano-theme";

type NavTo = "/quiz" | "/atlante" | "/stats" | "/metodo";

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY);
    const isDark =
      stored === "dark" ||
      (stored !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    const value = next ? "dark" : "light";
    localStorage.setItem(THEME_KEY, value);
    document.documentElement.dataset.theme = value;
  };
  return { dark, toggle };
}

const KNOWN = new Set(["/", "/quiz", "/result", "/atlante", "/metodo", "/stats", "/admin"]);

/** Strip the router basepath so visit logs read the same in any deployment. */
function routePath(pathname: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const path = base && pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname;
  if (path.startsWith("/p/")) return "/p";
  return KNOWN.has(path) ? path : "/404";
}

export function Shell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { lang, setLang } = useLang();
  const t = copy(lang);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { dark, toggle } = useTheme();

  useEffect(() => {
    if (navigator.webdriver) return;
    const mark = `meridiano-ping:${pathname}`;
    if (sessionStorage.getItem(mark)) return;
    sessionStorage.setItem(mark, "1");
    const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    void recordVisit({
      data: { visitorKey: visitKey(), path: routePath(pathname), lang, device },
    });
  }, [pathname, lang]);

  const [last, setLast] = useState<number | null>(null);
  useEffect(() => setLast(readLast()?.id ?? null), [pathname]);

  const width = wide ? "max-w-6xl" : "max-w-5xl";
  const nav: { to: NavTo; label: string }[] = [
    { to: "/quiz", label: t.navQuiz },
    { to: "/atlante", label: t.navAtlas },
    { to: "/stats", label: t.navStats },
    { to: "/metodo", label: t.navMethod },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenuto"
        className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30"
      >
        {t.skipToContent}
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/88 backdrop-blur-md">
        <div className={`mx-auto flex ${width} items-center justify-between gap-4 px-5 py-2.5`}>
          <Link to="/" className="group flex min-h-11 items-center gap-3">
            <Mark className="size-10 transition-transform duration-700 group-hover:rotate-45" />
            <span>
              <span className="block font-display text-[1.65rem] leading-none text-ink">
                Meridiano
              </span>
              <span className="kicker mt-0.5 block !text-[0.78rem]">{t.kicker}</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex">
            {nav.map((item) => (
              <NavItem key={item.to} {...item} current={pathname} />
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <div className="tabs" role="group" aria-label="Lingua / Language">
              {(["it", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  className="tab !px-2.5"
                  lang={code}
                  aria-label={code === "it" ? "IT, italiano" : "EN, English"}
                  aria-pressed={lang === code}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggle}
              aria-label={dark ? t.themeLight : t.themeDark}
              title={dark ? t.themeLight : t.themeDark}
              className="inline-flex size-11 items-center justify-center text-muted hover:text-ink"
            >
              {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
          </div>
        </div>
        <nav
          className={`mx-auto flex ${width} justify-between overflow-x-auto px-3 pb-1.5 md:hidden`}
        >
          {nav.map((item) => (
            <NavItem key={item.to} {...item} current={pathname} />
          ))}
        </nav>
      </header>
      <main
        id="contenuto"
        tabIndex={-1}
        className={`mx-auto w-full ${width} flex-1 px-5 py-10 outline-none sm:py-14`}
      >
        {children}
      </main>
      <footer className="mt-10">
        <div className={`mx-auto ${width} px-5`}>
          <div className="neatline" />
        </div>
        <div
          className={`mx-auto flex ${width} flex-col gap-4 px-5 py-8 text-base text-muted sm:flex-row sm:items-start sm:justify-between`}
        >
          <p className="max-w-xl">{t.disclaimer}</p>
          <div className="flex flex-col gap-1 sm:items-end">
            <a href={REPO_URL} className="link" rel="noopener">
              {t.source}
            </a>
            <span className="text-sm">
              {t.license} · v{VERSION}
            </span>
            {last ? (
              <Link to="/result" search={{ id: last }} className="link">
                {t.navLast}
              </Link>
            ) : null}
            <Link to="/admin" className="text-sm text-muted hover:text-ink">
              {t.navAdmin}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** The logo: a meridian ring crossed by a compass star. */
export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">
      <circle r="17" fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="1.3" />
      <circle r="14.5" fill="none" stroke="var(--color-ink)" strokeWidth="0.5" />
      <ellipse rx="6" ry="14.5" fill="none" stroke="var(--color-accent-2)" strokeWidth="1.6" />
      <path
        d="M0 -13 L2.4 -2.4 L13 0 L2.4 2.4 L0 13 L-2.4 2.4 L-13 0 L-2.4 -2.4 Z"
        fill="var(--color-ink)"
        opacity="0.9"
      />
      <path
        d="M0 -13 L2.4 -2.4 L0 0 Z M13 0 L2.4 2.4 L0 0 Z M0 13 L-2.4 2.4 L0 0 Z M-13 0 L-2.4 -2.4 L0 0 Z"
        fill="var(--color-card)"
      />
      <circle r="1.6" fill="var(--color-accent-2)" />
    </svg>
  );
}

function NavItem({ to, label, current }: { to: NavTo; label: string; current: string }) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const on = current === to || current === `${base}${to}`;
  return (
    <Link
      to={to}
      className={`sc inline-flex min-h-10 shrink-0 items-center border-b-2 px-1 text-[0.92rem] !tracking-normal transition-colors md:px-3 md:text-[1.02rem] md:!tracking-[0.06em] ${
        on ? "border-accent-2 text-ink" : "border-transparent text-muted hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}

export function Pending() {
  return (
    <div className="animate-pulse py-8">
      <div className="h-4 w-24 bg-paper-2" />
      <div className="mt-6 h-16 max-w-xl bg-paper-2" />
      <div className="mt-4 h-40 bg-paper-2" />
    </div>
  );
}
