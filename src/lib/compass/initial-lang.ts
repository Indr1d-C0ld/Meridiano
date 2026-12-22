import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";
import { readDefaultLang } from "@/lib/compass/fns";
import { LANG_COOKIE, pickLang } from "@/lib/compass/pick-lang";
import type { Lang } from "@/lib/compass/types";

/**
 * The language of the page. The server decides it before rendering, so nobody
 * sees a flash of the other one; the browser then reads it back from <html>.
 */
export const initialLang = createIsomorphicFn()
  .server(async (): Promise<Lang> => {
    const picked = pickLang(getCookie(LANG_COOKIE), getRequestHeader("accept-language"));
    return picked ?? readDefaultLang().catch(() => "it" as const);
  })
  .client(async (): Promise<Lang> => (document.documentElement.lang === "en" ? "en" : "it"));
