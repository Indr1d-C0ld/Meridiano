/**
 * The "reading": everything on the verdict page beyond the four numbers.
 * A short narrative, the tensions inside the answers, a map by topic, the
 * position relative to the other participants and the minority answers.
 * Pure functions, shared by client and server.
 */
import {
  AXES,
  META,
  POLES,
  QUESTIONS,
  contributions,
  positionOf,
  primaryAxis,
  signed,
  type Axis,
  type Contribution,
  type Lang,
  type Question,
  type Scores,
} from "@/lib/compass/bank";
import { TOPICS, type Topic } from "@/lib/compass/questions";

type Quad = "nn" | "np" | "pn" | "pp" | "center" | "x-" | "x+" | "y-" | "y+";

/** Which region of a plane: a quadrant, the centre, or one axis only when the other is near zero. */
function quad(x: number, y: number): Quad {
  const ax = Math.abs(x) >= 15;
  const ay = Math.abs(y) >= 15;
  if (!ax && !ay) return "center";
  if (!ay) return x < 0 ? "x-" : "x+";
  if (!ax) return y < 0 ? "y-" : "y+";
  return `${x < 0 ? "n" : "p"}${y < 0 ? "n" : "p"}` as Quad;
}

const EA: Record<Quad, Record<Lang, string>> = {
  nn: {
    it: "una sinistra libertaria, che cerca l'eguaglianza senza concentrare il potere",
    en: "a libertarian left, seeking equality without concentrating power",
  },
  np: {
    it: "una sinistra dello Stato, che affida a istituzioni forti il compito di correggere il mercato",
    en: "a state-minded left, trusting strong institutions to correct the market",
  },
  pn: {
    it: "una destra liberale, che vuole meno Stato sia nell'economia sia nella vita privata",
    en: "a liberal right, wanting less state in both the economy and private life",
  },
  pp: {
    it: "una destra d'ordine, che tiene insieme mercato e autorità",
    en: "a right of order, holding markets and authority together",
  },
  center: {
    it: "un equilibrio centrale, senza una spinta netta né sul mercato né sul potere",
    en: "a central balance, with no clear pull on either markets or power",
  },
  "x-": {
    it: "una preferenza per l'intervento pubblico, senza una spinta netta tra libertà e ordine",
    en: "a preference for public intervention, with no clear pull between liberty and order",
  },
  "x+": {
    it: "una preferenza per il mercato, senza una spinta netta tra libertà e ordine",
    en: "a preference for markets, with no clear pull between liberty and order",
  },
  "y-": {
    it: "una difesa delle libertà civili, senza una spinta netta sull'economia",
    en: "a defence of civil liberties, with no clear pull on the economy",
  },
  "y+": {
    it: "una domanda d'ordine e di decisione, senza una spinta netta sull'economia",
    en: "a demand for order and decisiveness, with no clear pull on the economy",
  },
};

const CS: Record<Quad, Record<Lang, string>> = {
  nn: {
    it: "un progressismo cosmopolita, aperto nei costumi e alla cooperazione tra Stati",
    en: "a cosmopolitan progressivism, open in customs and to cooperation between states",
  },
  np: {
    it: "un progressismo nazionale, aperto nei costumi ma geloso della sovranità",
    en: "a national progressivism, open in customs but protective of sovereignty",
  },
  pn: {
    it: "un conservatorismo europeista, legato alla tradizione ma favorevole alla cooperazione",
    en: "a pro-European conservatism, attached to tradition yet favouring cooperation",
  },
  pp: {
    it: "un conservatorismo identitario, che lega tradizione e priorità nazionale",
    en: "an identity conservatism, binding tradition to the national priority",
  },
  center: {
    it: "una posizione di mezzo, che non si lascia tirare né dalla tradizione né dal confine",
    en: "a middle position, pulled neither by tradition nor by the border",
  },
  "x-": {
    it: "un'apertura nei costumi, senza una spinta netta sulla sovranità",
    en: "openness in customs, with no clear pull on sovereignty",
  },
  "x+": {
    it: "un legame con la tradizione, senza una spinta netta sulla sovranità",
    en: "an attachment to tradition, with no clear pull on sovereignty",
  },
  "y-": {
    it: "un'apertura alla cooperazione tra Stati, senza una spinta netta sui costumi",
    en: "openness to cooperation between states, with no clear pull on customs",
  },
  "y+": {
    it: "una priorità nazionale, senza una spinta netta sui costumi",
    en: "a national priority, with no clear pull on customs",
  },
};

function pole(axis: Axis, value: number, lang: Lang) {
  return value < 0 ? META[axis].neg[lang] : META[axis].pos[lang];
}

export type Percentiles = Record<Axis, number>;

/** Share (0–100) of the crowd that sits below you on each axis (ties count half). */
export function percentiles(you: Scores, crowd: Scores[]): Percentiles | null {
  if (crowd.length < 12) return null;
  const out = { e: 0, a: 0, c: 0, s: 0 };
  for (const axis of AXES) {
    let below = 0;
    for (const p of crowd) {
      if (p[axis] < you[axis]) below += 1;
      else if (p[axis] === you[axis]) below += 0.5;
    }
    out[axis] = Math.round((below / crowd.length) * 100);
  }
  return out;
}

export function narrative(you: Scores, lang: Lang, pct: Percentiles | null): string[] {
  const it = lang === "it";
  const paragraphs: string[] = [];
  paragraphs.push(
    it
      ? `Su economia e autorità le tue risposte disegnano ${EA[quad(you.e, you.a)].it}. Su cultura e sovranità, ${CS[quad(you.c, you.s)].it}.`
      : `On the economy and authority your answers draw ${EA[quad(you.e, you.a)].en}. On culture and sovereignty, ${CS[quad(you.c, you.s)].en}.`,
  );

  const byMag = [...AXES].sort((x, y) => Math.abs(you[y]) - Math.abs(you[x]));
  const strong = byMag[0];
  const weak = byMag[3];
  if (Math.abs(you[strong]) >= 12) {
    const weakText =
      Math.abs(you[weak]) < 12
        ? it
          ? `il più sfumato è ${META[weak].it} (${signed(you[weak])}), dove le risposte quasi si compensano`
          : `the faintest is ${META[weak].en} (${signed(you[weak])}), where your answers nearly cancel out`
        : it
          ? `il più lieve è ${META[weak].it} (${signed(you[weak])})`
          : `the mildest is ${META[weak].en} (${signed(you[weak])})`;
    paragraphs.push(
      it
        ? `Il tuo tratto più marcato è ${META[strong].it} (${signed(you[strong])}), verso ${pole(strong, you[strong], lang)}; ${weakText}.`
        : `Your most marked trait is ${META[strong].en} (${signed(you[strong])}), toward ${pole(strong, you[strong], lang)}; ${weakText}.`,
    );
  } else {
    paragraphs.push(
      it
        ? "Nessun asse supera la soglia di un'inclinazione moderata: sei vicino al centro dello spazio, oppure le tue risposte si bilanciano tra loro."
        : "No axis passes the threshold of a moderate lean: either you sit near the centre of the space, or your answers balance each other out.",
    );
  }

  if (pct) {
    const axis = [...AXES].sort((x, y) => Math.abs(pct[y] - 50) - Math.abs(pct[x] - 50))[0];
    const share = pct[axis] >= 50 ? pct[axis] : 100 - pct[axis];
    const direction = pct[axis] >= 50 ? POLES[axis][lang][1] : POLES[axis][lang][0];
    if (share >= 60) {
      paragraphs.push(
        it
          ? `Rispetto a chi ha già risposto, ciò che ti distingue di più è ${META[axis].it}: sei più spostato verso «${direction.toLowerCase()}» del ${share}% dei partecipanti.`
          : `Compared with those who have already answered, what sets you apart most is ${META[axis].en}: you lean further toward “${direction.toLowerCase()}” than ${share}% of participants.`,
      );
    } else {
      paragraphs.push(
        it
          ? "Rispetto a chi ha già risposto, sei vicino al baricentro dell'osservatorio su tutti e quattro gli assi."
          : "Compared with those who have already answered, you sit near the observatory's centre of gravity on all four axes.",
      );
    }
  }
  return paragraphs;
}

export type Tension = { axis: Axis; pro: Contribution; contra: Contribution };

/**
 * Pairs of answers that pull the same axis in opposite directions with real
 * weight. Not a mistake: often the most interesting part of a portrait.
 */
export function tensions(answers: Record<number, number>): Tension[] {
  const moves = contributions(answers);
  const out: Tension[] = [];
  for (const axis of AXES) {
    const list = moves[axis];
    const pos = list.find((m) => m.delta > 0);
    const neg = list.find((m) => m.delta < 0);
    if (!pos || !neg) continue;
    const top = Math.max(...list.map((m) => Math.abs(m.delta)));
    if (Math.min(pos.delta, -neg.delta) < top * 0.5) continue;
    out.push({ axis, pro: pos, contra: neg });
  }
  return out.sort(
    (x, y) => Math.min(y.pro.delta, -y.contra.delta) - Math.min(x.pro.delta, -x.contra.delta),
  );
}

export type TopicReading = { topic: Topic; label: string; axis: Axis; value: number; n: number };

/** Lean per policy area, on the axis that area's statements load on most. */
export function topicMap(answers: Record<number, number>, lang: Lang): TopicReading[] {
  const groups = new Map<Topic, Question[]>();
  for (const q of QUESTIONS) {
    if (answers[q.id] == null) continue;
    groups.set(q.topic, [...(groups.get(q.topic) ?? []), q]);
  }
  const out: TopicReading[] = [];
  for (const [topic, qs] of groups) {
    const load: Scores = { e: 0, a: 0, c: 0, s: 0 };
    for (const q of qs) for (const axis of AXES) load[axis] += Math.abs(q.w[axis]);
    const axis = [...AXES].sort((x, y) => load[y] - load[x])[0];
    const pos = positionOf(answers, qs);
    out.push({ topic, label: TOPICS[topic][lang], axis, value: pos[axis], n: qs.length });
  }
  // A single statement says little about a whole area: prefer areas with two or more.
  const solid = out.filter((r) => r.n >= 2);
  return (solid.length >= 4 ? solid : out).sort((x, y) => Math.abs(y.value) - Math.abs(x.value));
}

/** Answer counts per statement: [strongly disagree … strongly agree]. */
export type Distribution = Record<number, [number, number, number, number, number]>;

export type RareAnswer = { question: Question; answer: number; share: number; total: number };

function bucket(v: number) {
  return v < 0 ? "dis" : v > 0 ? "agr" : "uns";
}

/** Answers that few other participants gave (by direction: agree/unsure/disagree). */
export function rareAnswers(
  answers: Record<number, number>,
  dist: Distribution,
  minTotal = 20,
): RareAnswer[] {
  const out: RareAnswer[] = [];
  for (const q of QUESTIONS) {
    const mine = answers[q.id];
    const row = dist[q.id];
    if (mine == null || !row) continue;
    const total = row.reduce((s, n) => s + n, 0);
    if (total < minTotal) continue;
    const same =
      bucket(mine) === "dis" ? row[0] + row[1] : bucket(mine) === "agr" ? row[3] + row[4] : row[2];
    const share = Math.round((same / total) * 100);
    if (share <= 25) out.push({ question: q, answer: mine, share, total });
  }
  return out.sort((x, y) => x.share - y.share);
}

/** For the stats page: how divisive each statement is (0 = consensus, 100 = split). */
export function divisiveness(dist: Distribution) {
  return QUESTIONS.map((q) => {
    const row = dist[q.id] ?? [0, 0, 0, 0, 0];
    const total = row.reduce((s, n) => s + n, 0);
    const agree = total ? (row[3] + row[4]) / total : 0;
    const disagree = total ? (row[0] + row[1]) / total : 0;
    const mean = total ? (row[0] * -2 + row[1] * -1 + row[3] + row[4] * 2) / total : 0;
    // 100 when agree and disagree are equal and together fill the sample.
    const split = Math.round(200 * Math.min(agree, disagree));
    return {
      question: q,
      total,
      agree: Math.round(agree * 100),
      disagree: Math.round(disagree * 100),
      mean,
      split,
    };
  }).filter((r) => r.total > 0);
}

export { primaryAxis };
