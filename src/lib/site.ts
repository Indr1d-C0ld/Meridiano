/** Public repository (GPL-3.0). */
export const REPO_URL = "https://github.com/Indr1d-C0ld/Meridiano";

export const VERSION = "3.1.0";

/** A file in public/, resolved against the base path ("/" or "/meridiano/"). */
export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

/** Absolute URL of a route, for share links (client only). */
export function absoluteUrl(path: string) {
  return `${window.location.origin}${asset(path)}`;
}

/** Public origin fixed at build time (SITE_URL), e.g. "https://example.org"; "" when unset. */
const ORIGIN = __SITE_ORIGIN__;

/** For metadata read by other sites, which need absolute addresses. */
export function publicUrl(path: string) {
  return `${ORIGIN}${asset(path)}`;
}

type PageMeta = { title: string; description?: string; path: string; hidden?: boolean };

/** Title, description and share-card tags of a page. `hidden` keeps it out of search engines. */
export function pageMeta({ title, description, path, hidden }: PageMeta) {
  return [
    { title },
    { property: "og:title", content: title },
    { property: "og:url", content: publicUrl(path) },
    ...(description
      ? [
          { name: "description", content: description },
          { property: "og:description", content: description },
        ]
      : []),
    ...(hidden ? [{ name: "robots", content: "noindex" }] : []),
  ];
}
