import type { Lang } from "@/lib/compass/types";

export const LANG_COOKIE = "meridiano-lang";

export function isLang(value: unknown): value is Lang {
  return value === "it" || value === "en";
}

/** First supported language in an Accept-Language header, by declared preference. */
export function fromAcceptLanguage(header: string | undefined): Lang | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.split("-")[0], weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .filter((x) => x.weight > 0)
    .sort((x, y) => y.weight - x.weight || x.i - y.i);
  const hit = ranked.find((x) => isLang(x.lang));
  return hit ? (hit.lang as Lang) : null;
}

/** An explicit choice wins, then the browser's languages; null leaves it to the site default. */
export function pickLang(cookie: string | undefined, accept: string | undefined): Lang | null {
  return isLang(cookie) ? cookie : fromAcceptLanguage(accept);
}
