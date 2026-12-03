/** Public repository (GPL-3.0). */
export const REPO_URL = "https://github.com/Indr1d-C0ld/Meridiano";

export const VERSION = "3.0.0";

/** A file in public/, resolved against the base path ("/" or "/meridiano/"). */
export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

/** Absolute URL of a route, for share links (client only). */
export function absoluteUrl(path: string) {
  return `${window.location.origin}${asset(path)}`;
}
