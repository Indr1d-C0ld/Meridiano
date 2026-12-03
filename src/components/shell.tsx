import { Link, useRouterState } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { copy } from "@/lib/compass/i18n";
import { useLang, visitorKey } from "@/lib/compass/lang";
import { recordVisit } from "@/lib/compass/fns";

const THEME_KEY = "meridiano-theme";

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

export function Shell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { lang, setLang } = useLang();
  const t = copy(lang);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { dark, toggle } = useTheme();

  useEffect(() => {
    const mark = `meridiano-ping:${pathname}`;
    if (sessionStorage.getItem(mark)) return;
    sessionStorage.setItem(mark, "1");
    const stored = localStorage.getItem("meridiano-lang");
    const visitLang = stored === "en" || stored === "it" ? stored : lang;
    const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    const path = pathname.startsWith("/p/") ? "/p" : pathname || "/";
    void recordVisit({ data: { visitorKey: visitorKey(), path, lang: visitLang, device } });
  }, [pathname, lang]);

  const width = wide ? "max-w-6xl" : "max-w-5xl";

  return (
    <div className="min-h-screen">
      <div className="h-1 bg-gradient-to-r from-axis-e via-axis-a to-axis-s" />
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className={`mx-auto flex ${width} items-center justify-between gap-4 px-5 py-3`}>
          <Link to="/" className="group flex min-h-11 items-center gap-3">
            <Mark />
            <span>
              <span className="block font-display text-xl leading-none tracking-tight text-ink">
                Meridiano
              </span>
              <span className="kicker mt-1 block !text-[0.65rem]">{t.kicker}</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            <NavItem to="/quiz" label={t.navQuiz} current={pathname} />
            <NavItem to="/stats" label={t.navStats} current={pathname} />
            <NavItem to="/" hash="metodo" label={t.navMethod} current="" />
          </nav>
          <div className="flex items-center gap-1">
            <div className="tabs">
              {(["it", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  className="tab !px-3"
                  aria-selected={lang === code}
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
              className="inline-flex size-11 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
          </div>
        </div>
        <nav className={`mx-auto flex ${width} gap-1 overflow-x-auto px-4 pb-2 sm:hidden`}>
          <NavItem to="/quiz" label={t.navQuiz} current={pathname} />
          <NavItem to="/stats" label={t.navStats} current={pathname} />
          <NavItem to="/" hash="metodo" label={t.navMethod} current="" />
        </nav>
      </header>
      <main className={`mx-auto ${width} px-5 py-10 sm:py-14`}>{children}</main>
      <footer className="border-t border-line">
        <div
          className={`mx-auto flex ${width} flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between`}
        >
          <p className="max-w-xl">{t.disclaimer}</p>
          <Link
            to="/admin"
            className="inline-flex min-h-11 items-center text-ink/70 hover:text-ink"
          >
            {t.navAdmin}
          </Link>
        </div>
      </footer>
    </div>
  );
}

/** The logo: a circle crossed by one meridian. */
export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle
        cx="18"
        cy="18"
        r="15"
        fill="var(--color-card)"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="6"
        ry="15"
        fill="none"
        stroke="var(--color-accent-2)"
        strokeWidth="2"
      />
      <line x1="3" y1="18" x2="33" y2="18" stroke="var(--color-ink)" strokeOpacity="0.35" />
    </svg>
  );
}

function NavItem({
  to,
  label,
  current,
  hash,
}: {
  to: "/" | "/quiz" | "/stats";
  label: string;
  current: string;
  hash?: string;
}) {
  const on = !hash && current === to;
  return (
    <Link
      to={to}
      hash={hash}
      className={`inline-flex min-h-10 items-center rounded-full px-3.5 text-sm transition-colors ${
        on ? "bg-ink text-paper" : "text-muted hover:bg-paper-2 hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}

export function Pending() {
  return (
    <div className="animate-pulse py-8">
      <div className="h-4 w-24 rounded-sm bg-paper-2" />
      <div className="mt-6 h-16 max-w-xl rounded-xl bg-paper-2" />
      <div className="mt-4 h-40 rounded-2xl bg-paper-2" />
    </div>
  );
}
