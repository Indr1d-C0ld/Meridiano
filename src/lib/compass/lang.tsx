import { useRouter } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Lang } from "@/lib/compass/bank";
import { LANG_COOKIE, isLang } from "@/lib/compass/pick-lang";

type LangCtx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const Ctx = createContext<LangCtx | null>(null);

/** `initial` is what the server rendered with (see initial-lang.ts). */
export function LangProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initial);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.documentElement.lang = next;
      const secure = window.location.protocol === "https:" ? "; secure" : "";
      const path = import.meta.env.BASE_URL;
      document.cookie = `${LANG_COOKIE}=${next}; path=${path}; max-age=31536000; samesite=lax${secure}`;
      localStorage.setItem(LANG_COOKIE, next);
      // Page titles come from the route context: have them recomputed.
      void router.invalidate();
    },
    [router],
  );

  // Choices made before 3.1 were only in localStorage: carry them over once.
  useEffect(() => {
    const stored = localStorage.getItem(LANG_COOKIE);
    if (isLang(stored) && !document.cookie.includes(`${LANG_COOKIE}=`)) setLang(stored);
  }, [setLang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLang outside provider");
  return ctx;
}

export function visitorKey() {
  const key = "meridiano-visitor";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

/**
 * Identifier for the visit counter: a new one every day, never the one stored
 * with the answers, so the two cannot be matched.
 */
export function visitKey() {
  const key = "meridiano-visit";
  const today = new Date().toISOString().slice(0, 10);
  const [day, id] = (localStorage.getItem(key) ?? "").split("|");
  if (day === today && id) return id;
  const next = crypto.randomUUID();
  localStorage.setItem(key, `${today}|${next}`);
  return next;
}
