/** The latest verdict opened in this browser, to find the way back to it. */
const KEY = "meridiano-last";

export type LastVerdict = { id: number; profileId: string; at: string };

export function readLast(): LastVerdict | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<LastVerdict> | null;
    return v && Number.isInteger(v.id) && v.id! > 0 && typeof v.profileId === "string"
      ? { id: v.id!, profileId: v.profileId, at: String(v.at ?? "") }
      : null;
  } catch {
    return null;
  }
}

export function rememberLast(v: LastVerdict) {
  localStorage.setItem(KEY, JSON.stringify(v));
}

/** Forget it; with an id, only if that is the one remembered. */
export function forgetLast(id?: number) {
  if (id === undefined || readLast()?.id === id) localStorage.removeItem(KEY);
}
