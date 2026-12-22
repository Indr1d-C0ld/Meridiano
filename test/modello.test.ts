import { describe, expect, it } from "vitest";
import {
  AXES,
  PROFILES,
  QUESTIONS,
  coherenceOf,
  positionOf,
  rankProfiles,
  routeQuestions,
  scoreAnswers,
  type Question,
} from "@/lib/compass/bank";
import { reached } from "@/lib/compass/funnel";
import { percentiles, tensions } from "@/lib/compass/reading";

/** Deterministic generator: a failure can always be reproduced. */
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const fill = (qs: Question[], f: (q: Question) => number) =>
  Object.fromEntries(qs.map((q) => [q.id, f(q)]));
const ROUTES = [
  ["rapido", routeQuestions("rapido", [])],
  ["completo", routeQuestions("completo", [])],
] as const;

describe("affermazioni e famiglie", () => {
  it("sono 60 e 24, con id unici, testi in due lingue e pesi validi", () => {
    expect(QUESTIONS).toHaveLength(60);
    expect(routeQuestions("rapido", [])).toHaveLength(24);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(60);
    for (const q of QUESTIONS) {
      expect(q.it.length).toBeGreaterThan(20);
      expect(q.en.length).toBeGreaterThan(20);
      expect(AXES.some((a) => q.w[a] !== 0)).toBe(true);
      for (const a of AXES) expect(Math.abs(q.w[a])).toBeLessThanOrEqual(2);
    }
    expect(new Set(PROFILES.map((p) => p.id)).size).toBe(24);
  });

  it("ogni famiglia è la più vicina a sé stessa", () => {
    for (const p of PROFILES) expect(rankProfiles(p)[0].profile.id).toBe(p.id);
  });
});

describe.each(ROUTES)("punteggio, percorso %s", (_mode, qs) => {
  it("arriva agli estremi e si inverte con le risposte", () => {
    for (const axis of AXES) {
      const up = fill(qs, (q) => 2 * Math.sign(q.w[axis]));
      const down = fill(qs, (q) => -2 * Math.sign(q.w[axis]));
      expect(positionOf(up, qs)[axis]).toBe(100);
      expect(positionOf(down, qs)[axis]).toBe(-100);
    }
  });

  it.each([-2, -1, 0, 1, 2])("segnare sempre %i è una lettura cauta e resta al centro", (v) => {
    const r = scoreAnswers(
      fill(qs, () => v),
      qs,
    );
    expect(r.cautious).toBe(true);
    expect(r.confidence).toBeLessThanOrEqual(54);
    for (const axis of AXES) expect(Math.abs(r[axis])).toBeLessThanOrEqual(10);
  });

  it("risposte tutte nello stesso verso danno coerenza piena e nessuna cautela", () => {
    const answers = fill(qs, (q) => {
      const main = [...AXES].sort((x, y) => Math.abs(q.w[y]) - Math.abs(q.w[x]))[0];
      return 2 * Math.sign(q.w[main]);
    });
    const r = scoreAnswers(answers, qs);
    expect(r.coherence).toBe(100);
    expect(r.cautious).toBe(false);
  });

  it("riconosce quasi sempre chi risponde a caso", () => {
    const next = random(42);
    let flagged = 0;
    const N = 1500;
    for (let i = 0; i < N; i += 1) {
      const answers = fill(qs, () => Math.floor(next() * 5) - 2);
      expect(coherenceOf(answers, qs)).toBeGreaterThanOrEqual(0);
      if (scoreAnswers(answers, qs).cautious) flagged += 1;
    }
    expect(flagged / N).toBeGreaterThan(qs.length > 30 ? 0.88 : 0.65);
  });

  it("non sospetta chi ha idee nette vicine a una famiglia", () => {
    const next = random(7);
    let flagged = 0;
    let total = 0;
    const strong = PROFILES.filter((p) => AXES.every((a) => Math.abs(p[a]) >= 36));
    expect(strong.length).toBeGreaterThan(0);
    for (const p of strong)
      for (let i = 0; i < 200; i += 1) {
        const answers = fill(qs, (q) => {
          let pull = 0;
          let load = 0;
          for (const a of AXES) {
            pull += (q.w[a] * p[a]) / 100;
            load += Math.abs(q.w[a]);
          }
          const noise = (next() + next() + next() - 1.5) * 1.2;
          return Math.max(-2, Math.min(2, Math.round((2.6 * pull) / load + noise)));
        });
        total += 1;
        if (scoreAnswers(answers, qs).cautious) flagged += 1;
      }
    expect(flagged / total).toBeLessThan(0.1);
  });

  it("rifiuta risposte mancanti o fuori scala", () => {
    const answers = fill(qs, () => 1);
    expect(() => scoreAnswers({ ...answers, [qs[0].id]: 3 }, qs)).toThrow("bad-answer");
    expect(() => scoreAnswers({}, qs)).toThrow("bad-answer");
  });
});

describe("lettura e imbuto", () => {
  it("trova una tensione tra risposte opposte sullo stesso asse", () => {
    // 1: tasse sui patrimoni; 2: servizi ai privati. D'accordo con entrambe.
    expect(tensions({ 1: 2, 2: 2 }).map((x) => x.axis)).toEqual(["e"]);
  });

  it("non dà percentili con pochi partecipanti", () => {
    const p = { e: 0, a: 0, c: 0, s: 0 };
    expect(percentiles(p, Array(11).fill(p))).toBeNull();
    expect(percentiles(p, Array(12).fill(p))).toEqual({ e: 50, a: 50, c: 50, s: 50 });
  });

  it("segna le tappe raggiunte, mai l'invio", () => {
    expect(reached(0, 24)).toEqual([]);
    expect(reached(1, 24)).toEqual([0]);
    expect(reached(12, 24)).toEqual([0, 25, 50]);
    expect(reached(60, 60)).toEqual([0, 25, 50, 75]);
  });
});
