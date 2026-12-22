import type { Mode } from "@/lib/compass/questions";

/** 0 = first answer; 25/50/75 = share of the route answered; 100 = submitted. */
export const STEPS = [0, 25, 50, 75, 100] as const;
export type Step = (typeof STEPS)[number];

export type FunnelRow = { mode: Mode; steps: Record<Step, number> };

/** Milestones reached with `done` answers out of `total` (100 is counted by the server). */
export function reached(done: number, total: number): Step[] {
  if (done < 1 || total < 1) return [];
  return STEPS.filter((step) => step < 100 && (done / total) * 100 >= step);
}

export function isClientStep(value: unknown): value is Step {
  return value === 0 || value === 25 || value === 50 || value === 75;
}

const KEY = "meridiano-funnel";

function sent(): string[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Client only: milestones not yet reported in this tab, marked as reported. */
export function takeNewSteps(mode: Mode, done: number, total: number): Step[] {
  const known = sent();
  const fresh = reached(done, total).filter((step) => !known.includes(`${mode}:${step}`));
  if (fresh.length)
    sessionStorage.setItem(KEY, JSON.stringify([...known, ...fresh.map((s) => `${mode}:${s}`)]));
  return fresh;
}

export function resetSteps() {
  sessionStorage.removeItem(KEY);
}
