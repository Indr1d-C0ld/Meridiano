import { PROFILES, profileById, type Profile } from "@/lib/compass/families";
import { QUESTIONS, routeQuestions, type Mode, type Question } from "@/lib/compass/questions";
import { AXES, type Axis, type Lang, type Scores, type Weights } from "@/lib/compass/types";

export { AXES, PROFILES, QUESTIONS, profileById, routeQuestions };
export type { Axis, Lang, Mode, Profile, Question, Scores, Weights };

export type ScoreResult = {
  e: number;
  a: number;
  c: number;
  s: number;
  confidence: number;
  intensity: number;
  neutralShare: number;
  coherence: number;
  profileId: string;
  secondId: string | null;
  distance: number;
  affinity: number;
  cautious: boolean;
};

export type AxisReading = {
  axis: Axis;
  label: string;
  value: number;
  neg: string;
  pos: string;
  text: string;
};

export const META: Record<
  Axis,
  { it: string; en: string; neg: Record<Lang, string>; pos: Record<Lang, string> }
> = {
  e: {
    it: "Economia",
    en: "Economy",
    neg: {
      it: "redistribuzione e intervento pubblico",
      en: "redistribution and an active state",
    },
    pos: { it: "mercato e iniziativa privata", en: "markets and private enterprise" },
  },
  a: {
    it: "Autorità",
    en: "Authority",
    neg: { it: "libertà civili e limiti al potere", en: "civil liberty and limits on power" },
    pos: { it: "ordine, sicurezza e decisione", en: "order, security and decisiveness" },
  },
  c: {
    it: "Cultura",
    en: "Culture",
    neg: { it: "cambiamento e apertura dei costumi", en: "change and more open customs" },
    pos: { it: "tradizione e continuità", en: "tradition and continuity" },
  },
  s: {
    it: "Sovranità",
    en: "Sovereignty",
    neg: { it: "cooperazione tra Stati", en: "cooperation between states" },
    pos: { it: "priorità nazionale", en: "the national priority" },
  },
};

/** Short pole names, used on charts and the wind rose. */
export const POLES: Record<Axis, Record<Lang, [string, string]>> = {
  e: { it: ["Intervento", "Mercato"], en: ["Intervention", "Markets"] },
  a: { it: ["Libertà", "Ordine"], en: ["Liberty", "Order"] },
  c: { it: ["Cambiamento", "Tradizione"], en: ["Change", "Tradition"] },
  s: { it: ["Cooperazione", "Nazione"], en: ["Cooperation", "Nation"] },
};

/** @deprecated kept for older call sites: the full bank minus disabled ids. */
export function enabledQuestions(disabled: number[]): Question[] {
  return routeQuestions("completo", disabled);
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function affinityFromDistance(distance: number) {
  return clamp(Math.round(100 - distance * 0.62), 0, 100);
}

/** Normalised position (−100…+100 per axis) from any set of answered statements. */
export function positionOf(answers: Record<number, number>, qs: Question[]): Scores {
  const raw: Scores = { e: 0, a: 0, c: 0, s: 0 };
  const max: Scores = { e: 0, a: 0, c: 0, s: 0 };
  for (const q of qs) {
    const v = answers[q.id];
    if (v == null) continue;
    for (const axis of AXES) {
      raw[axis] += v * q.w[axis];
      max[axis] += 2 * Math.abs(q.w[axis]);
    }
  }
  const out = { e: 0, a: 0, c: 0, s: 0 };
  for (const axis of AXES)
    out[axis] = max[axis] === 0 ? 0 : Math.round((raw[axis] / max[axis]) * 100);
  return out;
}

/** The axis a statement loads on most (ties go to the first in AXES order). */
export function primaryAxis(q: Question): Axis {
  let best: Axis = "e";
  for (const axis of AXES) if (Math.abs(q.w[axis]) > Math.abs(q.w[best])) best = axis;
  return best;
}

export function scoreAnswers(answers: Record<number, number>, qs: Question[]): ScoreResult {
  if (qs.length < 8) {
    throw new Error("min-questions");
  }
  let absSum = 0;
  let zeros = 0;

  for (const q of qs) {
    const v = answers[q.id];
    if (v !== -2 && v !== -1 && v !== 0 && v !== 1 && v !== 2) {
      throw new Error("bad-answer");
    }
    if (v === 0) zeros += 1;
    absSum += Math.abs(v);
  }

  const { e, a, c, s } = positionOf(answers, qs);

  // Coherence: on each axis, how consistently the statements that load mainly
  // on it push in the same direction.
  const coherences: number[] = [];
  for (const axis of AXES) {
    const signs = qs
      .filter((q) => q.w[axis] !== 0 && primaryAxis(q) === axis)
      .map((q) => {
        const v = answers[q.id] ?? 0;
        return v === 0 ? 0 : Math.sign(v * q.w[axis]);
      })
      .filter((sign) => sign !== 0);
    if (signs.length < 2) continue;
    const pos = signs.filter((sign) => sign > 0).length;
    coherences.push(Math.max(pos, signs.length - pos) / signs.length);
  }
  const coherence = coherences.length
    ? coherences.reduce((sum, n) => sum + n, 0) / coherences.length
    : 0.5;
  const intensity = absSum / (2 * qs.length);
  const neutralShare = zeros / qs.length;
  // Short routes carry less evidence: confidence is scaled by coverage.
  const coverage = Math.min(1, 0.78 + 0.22 * (qs.length / QUESTIONS.length));
  let confidence = Math.round(
    100 * coverage * (0.4 * intensity + 0.2 * (1 - neutralShare) + 0.4 * coherence),
  );
  const cautious = neutralShare > 0.4 || coherence < 0.45 || intensity < 0.28;
  if (cautious) confidence = Math.min(confidence, 54);
  confidence = clamp(confidence, 6, 96);

  const ranked = rankProfiles({ e, a, c, s });
  const best = ranked[0];
  const second = ranked[1];
  const showSecond = second != null && second.distance - best.distance < 16;

  return {
    e,
    a,
    c,
    s,
    confidence,
    intensity: Math.round(intensity * 100),
    neutralShare: Math.round(neutralShare * 100),
    coherence: Math.round(coherence * 100),
    profileId: best.profile.id,
    secondId: showSecond ? second.profile.id : null,
    distance: best.distance,
    affinity: best.affinity,
    cautious,
  };
}

export function leanWord(mag: number, lang: Lang) {
  if (mag < 12) return lang === "it" ? "Quasi in centro" : "Near the centre";
  if (mag < 35) return lang === "it" ? "Inclinazione moderata" : "Moderate lean";
  if (mag < 62) return lang === "it" ? "Inclinazione netta" : "Clear lean";
  return lang === "it" ? "Inclinazione molto marcata" : "Very marked lean";
}

export function axisReadings(result: Pick<ScoreResult, Axis>, lang: Lang): AxisReading[] {
  return AXES.map((axis) => {
    const value = result[axis];
    const mag = Math.abs(value);
    const pole = value < 0 ? META[axis].neg[lang] : META[axis].pos[lang];
    const text =
      mag < 12
        ? lang === "it"
          ? "Quasi in centro: su questo asse nessun polo prevale in modo utile."
          : "Near the centre: on this axis neither pole usefully prevails."
        : lang === "it"
          ? `${leanWord(mag, lang)} verso ${pole}.`
          : `${leanWord(mag, lang)} toward ${pole}.`;
    return {
      axis,
      label: META[axis][lang],
      value,
      neg: META[axis].neg[lang],
      pos: META[axis].pos[lang],
      text,
    };
  });
}

export const CHOICES: { value: -2 | -1 | 0 | 1 | 2; it: string; en: string }[] = [
  { value: -2, it: "Per niente d'accordo", en: "Strongly disagree" },
  { value: -1, it: "Poco d'accordo", en: "Disagree" },
  { value: 0, it: "Incerto", en: "Unsure" },
  { value: 1, it: "D'accordo", en: "Agree" },
  { value: 2, it: "Molto d'accordo", en: "Strongly agree" },
];

export type RankedProfile = { profile: Profile; distance: number; affinity: number };

export function distance4(p: Scores, q: Scores) {
  return Math.hypot(p.e - q.e, p.a - q.a, p.c - q.c, p.s - q.s);
}

/** Every profile, nearest first, with geometric distance and affinity. */
export function rankProfiles(scores: Scores): RankedProfile[] {
  return PROFILES.map((profile) => {
    const distance = distance4(profile, scores);
    return { profile, distance: Math.round(distance), affinity: affinityFromDistance(distance) };
  }).sort((x, y) => x.distance - y.distance);
}

export type Contribution = { question: Question; answer: number; delta: number };

/**
 * How many points each answer moved each axis (on the −100…+100 scale).
 * Works for any route: only the statements that were answered count.
 */
export function contributions(answers: Record<number, number>): Record<Axis, Contribution[]> {
  const qs = QUESTIONS.filter((q) => answers[q.id] != null);
  const out: Record<Axis, Contribution[]> = { e: [], a: [], c: [], s: [] };
  for (const axis of AXES) {
    const max = qs.reduce((sum, q) => sum + 2 * Math.abs(q.w[axis]), 0);
    if (max === 0) continue;
    for (const q of qs) {
      if (q.w[axis] === 0) continue;
      const answer = answers[q.id];
      const delta = (answer * q.w[axis] * 100) / max;
      if (Math.abs(delta) < 0.5) continue;
      out[axis].push({ question: q, answer, delta: Math.round(delta * 10) / 10 });
    }
    out[axis].sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  }
  return out;
}

/** Axis accent colours (CSS variables defined in styles.css). */
export const AXIS_COLOR: Record<Axis, string> = {
  e: "var(--color-axis-e)",
  a: "var(--color-axis-a)",
  c: "var(--color-axis-c)",
  s: "var(--color-axis-s)",
};

export function choiceLabel(value: number, lang: Lang) {
  const choice = CHOICES.find((c) => c.value === value);
  return choice ? choice[lang] : "";
}

export function signed(n: number) {
  return n > 0 ? `+${n}` : String(n);
}
