import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { getSql, type Sql } from "@/lib/db";
import { allow, clientAddress, isBlocked, isBot, noteFailure } from "@/lib/limits";
import {
  QUESTIONS,
  routeQuestions,
  scoreAnswers,
  type Lang,
  type Mode,
  type ScoreResult,
} from "@/lib/compass/bank";
import { isClientStep, type FunnelRow } from "@/lib/compass/funnel";
import type { Distribution } from "@/lib/compass/reading";
import { countStep, csvCell, eraseVerdict, eraseVisitor, readFunnel } from "@/lib/compass/records";

const HINT = "MERIDIAN";

/** ADMIN_CODE in the environment wins over the code stored in the database. */
function envAdminCode(): string | null {
  const raw = typeof process !== "undefined" ? process.env.ADMIN_CODE : undefined;
  return raw && raw.trim().length >= 6 ? raw.trim() : null;
}

type SettingsRow = {
  admin_code_hash: string;
  code_changed: boolean;
  comments_enabled: boolean;
  premoderate: boolean;
  stats_public: boolean;
  quiz_open: boolean;
  show_figures: boolean;
  default_lang: string;
  welcome_it: string;
  welcome_en: string;
  disabled_questions: string;
};

export type PublicSettings = {
  quizOpen: boolean;
  commentsEnabled: boolean;
  premoderate: boolean;
  statsPublic: boolean;
  showFigures: boolean;
  defaultLang: Lang;
  welcomeIt: string;
  welcomeEn: string;
  disabled: number[];
  hintCode: string | null;
  codeFromEnv: boolean;
};

export type Point4 = { e: number; a: number; c: number; s: number };

export type PublicStats = {
  total: number;
  rated: number;
  avgRating: number | null;
  avgConfidence: number;
  cautiousShare: number;
  means: { e: number; a: number; c: number; s: number };
  families: { id: string; n: number }[];
  points: Point4[];
  ratings: { rating: number; n: number }[];
  langs: { lang: string; n: number }[];
  days: { day: string; visits: number; people: number }[];
  devices: { device: string; n: number }[];
  visitors: number;
  comments: {
    id: number;
    rating: number | null;
    comment: string;
    profileId: string;
    lang: string;
    createdAt: string;
  }[];
  byProfileRating: { id: string; n: number; avg: number }[];
  modes: { mode: string; n: number }[];
  dist: Distribution;
};

function address() {
  return clientAddress(getRequestIP(), getRequestHeader("x-forwarded-for"));
}

function cleanMode(value: unknown): Mode {
  return value === "rapido" ? "rapido" : "completo";
}

/** Answer counts per statement, from the most recent assessments. */
async function readDistribution(sql: Sql): Promise<Distribution> {
  const rows = await sql<{ answers: string | null }>`
    select answers from assessments where answers is not null order by id desc limit 3000
  `;
  const dist: Distribution = {};
  for (const row of rows) {
    for (const [id, v] of Object.entries(parseAnswers(row.answers))) {
      const slot = (dist[Number(id)] ??= [0, 0, 0, 0, 0]);
      slot[v + 2] += 1;
    }
  }
  return dist;
}

function toPoint(row: Point4): Point4 {
  return { e: num(row.e), a: num(row.a), c: num(row.c), s: num(row.s) };
}

function parseAnswers(raw: unknown): Record<number, number> {
  if (typeof raw !== "string" || !raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, number>;
    const out: Record<number, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if ([-2, -1, 0, 1, 2].includes(value)) out[Number(key)] = value;
    }
    return out;
  } catch {
    return {};
  }
}

async function newShareToken() {
  const { randomBytes } = await import("node:crypto");
  return randomBytes(9).toString("base64url");
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function parseDisabled(raw: string): number[] {
  return raw
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isInteger(n) && QUESTIONS.some((q) => q.id === n));
}

async function hashCode(code: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(code.normalize("NFKC").trim().toUpperCase()).digest("hex");
}

async function codesMatch(stored: string, code: string) {
  const { timingSafeEqual } = await import("node:crypto");
  const got = await hashCode(code);
  const a = Buffer.from(stored);
  const b = Buffer.from(got);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function readSettings(sql: Sql): Promise<SettingsRow> {
  const rows = await sql<SettingsRow>`select * from site_settings where id = 1`;
  const row = rows[0];
  if (!row) throw new Error("settings-missing");
  return row;
}

function toPublic(row: SettingsRow): PublicSettings {
  const lang: Lang = row.default_lang === "en" ? "en" : "it";
  return {
    quizOpen: row.quiz_open,
    commentsEnabled: row.comments_enabled,
    premoderate: row.premoderate,
    statsPublic: row.stats_public,
    showFigures: row.show_figures,
    defaultLang: lang,
    welcomeIt: row.welcome_it,
    welcomeEn: row.welcome_en,
    disabled: parseDisabled(row.disabled_questions),
    // The default code is only ever hinted in local development.
    hintCode: import.meta.env.DEV && !row.code_changed && !envAdminCode() ? HINT : null,
    codeFromEnv: envAdminCode() != null,
  };
}

function asBool(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1 || v === "1";
}

function normalizeSettings(row: SettingsRow): SettingsRow {
  return {
    ...row,
    code_changed: asBool(row.code_changed),
    comments_enabled: asBool(row.comments_enabled),
    premoderate: asBool(row.premoderate),
    stats_public: asBool(row.stats_public),
    quiz_open: asBool(row.quiz_open),
    show_figures: asBool(row.show_figures),
  };
}

function stamp(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function fillDays(rows: { day: string; visits: number; people: number }[]) {
  const map = new Map(rows.map((row) => [String(row.day).slice(0, 10), row]));
  const out: { day: string; visits: number; people: number }[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const hit = map.get(key);
    out.push({
      day: key.slice(5),
      visits: hit ? num(hit.visits) : 0,
      people: hit ? num(hit.people) : 0,
    });
  }
  return out;
}

async function readStats(sql: Sql): Promise<PublicStats> {
  const summary = await sql<{
    total: number;
    rated: number;
    avg_rating: number | null;
    avg_confidence: number | null;
    cautious_share: number | null;
    e: number | null;
    a: number | null;
    c: number | null;
    s: number | null;
  }>`
    select
      count(*)::int as total,
      count(rating)::int as rated,
      avg(rating) as avg_rating,
      avg(confidence) as avg_confidence,
      avg(case when cautious then 1.0 else 0 end) as cautious_share,
      avg(e) as e,
      avg(a) as a,
      avg(c) as c,
      avg(s) as s
    from assessments
  `;
  const head = summary[0];
  const families = await sql<{ id: string; n: number }>`
    select profile_id as id, count(*)::int as n
    from assessments
    group by profile_id
    order by n desc
  `;
  const points = await sql<Point4>`
    select e, a, c, s from assessments order by id desc limit 600
  `;
  const ratings = await sql<{ rating: number; n: number }>`
    select rating, count(*)::int as n
    from assessments
    where rating is not null
    group by rating
    order by rating
  `;
  const langs = await sql<{ lang: string; n: number }>`
    select lang, count(*)::int as n from assessments group by lang order by n desc
  `;
  const days = await sql<{ day: string; visits: number; people: number }>`
    select day::text as day,
           count(*)::int as visits,
           count(distinct visitor_key)::int as people
    from visits
    where day >= current_date - 29
    group by day
    order by day
  `;
  const devices = await sql<{ device: string; n: number }>`
    select device, count(distinct visitor_key)::int as n
    from visits
    group by device
    order by n desc
  `;
  const visitors = await sql<{ n: number }>`
    select count(distinct visitor_key)::int as n from visits
  `;
  const comments = await sql<{
    id: number;
    rating: number | null;
    comment: string;
    profile_id: string;
    lang: string;
    created_at: unknown;
  }>`
    select id, rating, comment, profile_id, lang,
           to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
    from assessments
    where comment_status = 'visible'
      and comment is not null
      and length(btrim(comment)) > 0
    order by id desc
    limit 30
  `;
  const byProfile = await sql<{ id: string; n: number; avg: number }>`
    select profile_id as id, count(*)::int as n, avg(rating) as avg
    from assessments
    where rating is not null
    group by profile_id
    having count(*) >= 3
    order by n desc
  `;

  const modes = await sql<{ mode: string; n: number }>`
    select mode, count(*)::int as n from assessments group by mode order by n desc
  `;
  const dist = await readDistribution(sql);

  return {
    modes: modes.map((row) => ({ mode: row.mode, n: num(row.n) })),
    dist,
    total: num(head?.total),
    rated: num(head?.rated),
    avgRating: num(head?.rated) > 0 ? Math.round(num(head?.avg_rating) * 10) / 10 : null,
    avgConfidence: Math.round(num(head?.avg_confidence)),
    cautiousShare: Math.round(num(head?.cautious_share) * 100),
    means: {
      e: Math.round(num(head?.e)),
      a: Math.round(num(head?.a)),
      c: Math.round(num(head?.c)),
      s: Math.round(num(head?.s)),
    },
    families: families.map((row) => ({ id: row.id, n: num(row.n) })),
    points: points.map(toPoint),
    ratings: ratings.map((row) => ({ rating: num(row.rating), n: num(row.n) })),
    langs: langs.map((row) => ({ lang: row.lang, n: num(row.n) })),
    days: fillDays(days),
    devices: devices.map((row) => ({ device: row.device, n: num(row.n) })),
    visitors: num(visitors[0]?.n),
    comments: comments.map((row) => ({
      id: num(row.id),
      rating: row.rating == null ? null : num(row.rating),
      comment: row.comment,
      profileId: row.profile_id,
      lang: row.lang,
      createdAt: stamp(row.created_at),
    })),
    byProfileRating: byProfile.map((row) => ({
      id: row.id,
      n: num(row.n),
      avg: Math.round(num(row.avg) * 10) / 10,
    })),
  };
}

function cleanVisitor(value: unknown) {
  if (typeof value !== "string") return null;
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(value)) return null;
  return value;
}

function cleanLang(value: unknown): Lang | null {
  return value === "it" || value === "en" ? value : null;
}

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const settings = toPublic(normalizeSettings(await readSettings(sql)));
  const stats = settings.statsPublic ? await readStats(sql) : null;
  return { settings, stats };
});

/** Site-wide default, for browsers that ask for neither Italian nor English. */
export const readDefaultLang = createServerFn({ method: "GET" }).handler(
  async (): Promise<Lang> => {
    const sql = await getSql();
    return toPublic(await readSettings(sql)).defaultLang;
  },
);

export const recordVisit = createServerFn({ method: "POST" })
  .validator((data: { visitorKey: string; path: string; lang: string; device: string }) => data)
  .handler(async ({ data }) => {
    const visitor = cleanVisitor(data.visitorKey);
    const lang = cleanLang(data.lang);
    const device = data.device === "mobile" || data.device === "desktop" ? data.device : null;
    const path = typeof data.path === "string" ? data.path.slice(0, 64) : "";
    if (!visitor || !lang || !device || !/^\/[a-z0-9/-]*$/.test(path)) return { ok: false };
    if (isBot(getRequestHeader("user-agent")) || !allow("visit", address())) return { ok: false };
    const sql = await getSql();
    await sql`
      insert into visits (visitor_key, path, lang, device)
      values (${visitor}, ${path}, ${lang}, ${device})
    `;
    return { ok: true };
  });

export const submitAssessment = createServerFn({ method: "POST" })
  .validator(
    (data: {
      answers: Record<string, number>;
      lang: string;
      visitorKey: string;
      device: string;
      mode: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const visitor = cleanVisitor(data.visitorKey);
    const lang = cleanLang(data.lang);
    const device = data.device === "mobile" || data.device === "desktop" ? data.device : "desktop";
    if (!visitor || !lang || !data.answers || typeof data.answers !== "object") {
      return { ok: false as const, error: "bad-answer" };
    }
    const sql = await getSql();
    const settings = toPublic(normalizeSettings(await readSettings(sql)));
    if (!settings.quizOpen) return { ok: false as const, error: "closed" };
    const recent = await sql<{ n: number }>`
      select count(*)::int as n from assessments
      where visitor_key = ${visitor}
        and created_at > now() - interval '1 day'
    `;
    // The first limit is a courtesy (the browser picks its own key), the second is not.
    if (num(recent[0]?.n) >= 8) return { ok: false as const, error: "rate" };

    const mode = cleanMode(data.mode);
    const route = routeQuestions(mode, settings.disabled);
    const answers: Record<number, number> = {};
    for (const q of route) {
      const raw = data.answers[String(q.id)];
      if (raw !== -2 && raw !== -1 && raw !== 0 && raw !== 1 && raw !== 2) {
        return { ok: false as const, error: "bad-answer" };
      }
      answers[q.id] = raw;
    }
    let result: ScoreResult;
    try {
      result = scoreAnswers(answers, route);
    } catch (error) {
      const message = error instanceof Error ? error.message : "bad-answer";
      return { ok: false as const, error: message };
    }
    if (!allow("submit", address())) return { ok: false as const, error: "rate" };
    const token = await newShareToken();
    const inserted = await sql<{ id: number }>`
      insert into assessments (
        lang, visitor_key, device, e, a, c, s, profile_id, confidence, intensity, coherence, cautious,
        answers, share_token, mode
      ) values (
        ${lang}, ${visitor}, ${device}, ${result.e}, ${result.a}, ${result.c}, ${result.s},
        ${result.profileId}, ${result.confidence}, ${result.intensity}, ${result.coherence}, ${result.cautious},
        ${JSON.stringify(answers)}, ${token}, ${mode}
      )
      returning id
    `;
    // A statistic must never cost someone their verdict.
    await countStep(sql, mode, 100).catch((err) => console.error("[funnel]", err));
    return {
      ok: true as const,
      id: num(inserted[0]?.id),
      result,
      showFigures: settings.showFigures,
    };
  });

/** Anonymous progress: adds one to a daily total, stores nothing about who. */
export const recordStep = createServerFn({ method: "POST" })
  .validator((data: { mode: string; steps: number[] }) => data)
  .handler(async ({ data }) => {
    const mode = data.mode === "rapido" || data.mode === "completo" ? data.mode : null;
    const steps = Array.isArray(data.steps) ? [...new Set(data.steps)].filter(isClientStep) : [];
    if (!mode || steps.length === 0) return { ok: false };
    if (isBot(getRequestHeader("user-agent")) || !allow("funnel", address())) return { ok: false };
    const sql = await getSql();
    for (const step of steps) await countStep(sql, mode, step);
    return { ok: true };
  });

/** Erase one verdict (`id`) or, without it, every verdict of this browser. */
export const eraseData = createServerFn({ method: "POST" })
  .validator((data: { visitorKey: string; id?: number }) => data)
  .handler(async ({ data }) => {
    const visitor = cleanVisitor(data.visitorKey);
    if (!visitor) return { ok: false as const, error: "own" };
    if (!allow("erase", address())) return { ok: false as const, error: "slow" };
    const sql = await getSql();
    if (data.id === undefined) {
      return { ok: true as const, erased: await eraseVisitor(sql, visitor) };
    }
    const erased = await eraseVerdict(sql, num(data.id), visitor);
    return erased > 0 ? { ok: true as const, erased } : { ok: false as const, error: "own" };
  });

export const getAssessment = createServerFn({ method: "POST" })
  .validator((data: { id: number; visitorKey: string }) => data)
  .handler(async ({ data }) => {
    const visitor = cleanVisitor(data.visitorKey);
    const id = num(data.id);
    if (!visitor || id <= 0) return { ok: false as const, error: "notfound" };
    const sql = await getSql();
    const settings = toPublic(normalizeSettings(await readSettings(sql)));
    const rows = await sql<{
      id: number;
      lang: string;
      visitor_key: string;
      e: number;
      a: number;
      c: number;
      s: number;
      profile_id: string;
      confidence: number;
      intensity: number;
      coherence: number;
      cautious: boolean;
      rating: number | null;
      comment: string | null;
      comment_status: string;
      answers: string | null;
      share_token: string | null;
      mode: string;
      created_at: unknown;
    }>`
      select id, lang, visitor_key, e, a, c, s, profile_id, confidence, intensity, coherence, cautious,
             rating, comment, comment_status, answers, share_token, mode,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from assessments
      where id = ${id}
    `;
    const row = rows[0];
    if (!row || row.visitor_key !== visitor) return { ok: false as const, error: "own" };
    const points = settings.statsPublic
      ? await sql<Point4>`
          select e, a, c, s from assessments where id <> ${id} order by id desc limit 400
        `
      : [];
    let token = row.share_token;
    if (!token) {
      token = await newShareToken();
      await sql`update assessments set share_token = ${token} where id = ${id}`;
    }
    const history = await sql<Point4 & { id: number; profile_id: string; created_at: unknown }>`
      select id, e, a, c, s, profile_id,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from assessments
      where visitor_key = ${visitor}
      order by id desc
      limit 12
    `;
    return {
      ok: true as const,
      showFigures: settings.showFigures,
      commentsEnabled: settings.commentsEnabled,
      assessment: {
        id: num(row.id),
        lang: row.lang === "en" ? "en" : "it",
        e: num(row.e),
        a: num(row.a),
        c: num(row.c),
        s: num(row.s),
        profileId: row.profile_id,
        confidence: num(row.confidence),
        intensity: num(row.intensity),
        coherence: num(row.coherence),
        cautious: asBool(row.cautious),
        rating: row.rating == null ? null : num(row.rating),
        comment: row.comment,
        commentStatus: row.comment_status,
        answers: parseAnswers(row.answers),
        shareToken: token,
        mode: row.mode,
        createdAt: stamp(row.created_at),
      },
      crowd: points.map(toPoint),
      dist: settings.statsPublic ? await readDistribution(sql) : {},
      history: history.map((h) => ({
        ...toPoint(h),
        id: num(h.id),
        profileId: h.profile_id,
        createdAt: stamp(h.created_at),
      })),
    };
  });

export const submitFeedback = createServerFn({ method: "POST" })
  .validator((data: { id: number; visitorKey: string; rating: number; comment: string }) => data)
  .handler(async ({ data }) => {
    const visitor = cleanVisitor(data.visitorKey);
    const id = num(data.id);
    const rating = num(data.rating);
    if (!visitor || id <= 0) return { ok: false as const, error: "notfound" };
    if (![1, 2, 3, 4, 5].includes(rating)) return { ok: false as const, error: "bad-answer" };
    let comment = typeof data.comment === "string" ? data.comment.replace(/\s+/g, " ").trim() : "";
    if (comment.length > 280) comment = comment.slice(0, 280);
    if (comment.includes("@")) return { ok: false as const, error: "personal" };
    if (!allow("feedback", address())) return { ok: false as const, error: "slow" };
    const sql = await getSql();
    const settings = normalizeSettings(await readSettings(sql));
    const existing = await sql<{ rating: number | null }>`
      select rating from assessments where id = ${id} and visitor_key = ${visitor}
    `;
    if (!existing[0]) return { ok: false as const, error: "own" };
    if (existing[0].rating != null) return { ok: false as const, error: "rated" };
    const allowComment = settings.comments_enabled && comment.length > 0;
    const status = !allowComment ? "none" : settings.premoderate ? "pending" : "visible";
    const stored = allowComment ? comment : null;
    await sql`
      update assessments
      set rating = ${rating},
          comment = ${stored},
          comment_status = ${status}
      where id = ${id} and visitor_key = ${visitor} and rating is null
    `;
    return { ok: true as const, status };
  });

type Gate = { ok: true; row: SettingsRow } | { ok: false; error: "forbidden" | "locked" };

async function requireAdmin(sql: Sql, code: string): Promise<Gate> {
  const from = address();
  // Checked before the code, so a locked-out caller cannot keep probing.
  if (isBlocked("admin", from)) return { ok: false, error: "locked" };
  const row = normalizeSettings(await readSettings(sql));
  const fromEnv = envAdminCode();
  // Secure by default: in production the seeded code never opens the panel.
  if (!fromEnv && !row.code_changed && !import.meta.env.DEV)
    return { ok: false, error: "forbidden" };
  const stored = fromEnv ? await hashCode(fromEnv) : row.admin_code_hash;
  if (await codesMatch(stored, code ?? "")) return { ok: true, row };
  noteFailure("admin", from);
  return { ok: false, error: "forbidden" };
}

export const getAdminData = createServerFn({ method: "POST" })
  .validator((data: { code: string }) => data)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const gate = await requireAdmin(sql, data.code);
    if (!gate.ok) return { ok: false as const, error: gate.error };
    const row = gate.row;
    const stats = await readStats(sql);
    const today = await sql<{ visits: number; people: number }>`
      select count(*)::int as visits, count(distinct visitor_key)::int as people
      from visits
      where day = current_date
    `;
    const totalVisits = await sql<{ n: number }>`select count(*)::int as n from visits`;
    const recentVisits = await sql<{
      created_at: unknown;
      path: string;
      lang: string;
      device: string;
      visitor_key: string;
    }>`
      select to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at,
             path, lang, device, visitor_key
      from visits
      order by id desc
      limit 80
    `;
    const recentResults = await sql<{
      id: number;
      created_at: unknown;
      lang: string;
      device: string;
      visitor_key: string;
      e: number;
      a: number;
      c: number;
      s: number;
      profile_id: string;
      confidence: number;
      rating: number | null;
    }>`
      select id,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at,
             lang, device, visitor_key, e, a, c, s, profile_id, confidence, rating
      from assessments
      order by id desc
      limit 40
    `;
    const queue = await sql<{
      id: number;
      created_at: unknown;
      rating: number | null;
      comment: string;
      comment_status: string;
      profile_id: string;
      lang: string;
    }>`
      select id,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at,
             rating, comment, comment_status, profile_id, lang
      from assessments
      where comment is not null and length(btrim(comment)) > 0
      order by id desc
      limit 100
    `;
    const pub = toPublic(row);
    const funnel: FunnelRow[] = await readFunnel(sql);
    return {
      ok: true as const,
      funnel,
      settings: pub,
      stats,
      todayVisits: num(today[0]?.visits),
      todayPeople: num(today[0]?.people),
      totalVisits: num(totalVisits[0]?.n),
      recentVisits: recentVisits.map((item) => ({
        createdAt: stamp(item.created_at),
        path: item.path,
        lang: item.lang,
        device: item.device,
        visitor: item.visitor_key.slice(0, 6),
      })),
      recentResults: recentResults.map((item) => ({
        id: num(item.id),
        createdAt: stamp(item.created_at),
        lang: item.lang,
        device: item.device,
        visitor: item.visitor_key.slice(0, 6),
        e: num(item.e),
        a: num(item.a),
        c: num(item.c),
        s: num(item.s),
        profileId: item.profile_id,
        confidence: num(item.confidence),
        rating: item.rating == null ? null : num(item.rating),
      })),
      queue: queue.map((item) => ({
        id: num(item.id),
        createdAt: stamp(item.created_at),
        rating: item.rating == null ? null : num(item.rating),
        comment: item.comment,
        status: item.comment_status,
        profileId: item.profile_id,
        lang: item.lang,
      })),
    };
  });

export const updateSettings = createServerFn({ method: "POST" })
  .validator(
    (data: {
      code: string;
      commentsEnabled: boolean;
      premoderate: boolean;
      statsPublic: boolean;
      quizOpen: boolean;
      showFigures: boolean;
      defaultLang: string;
      welcomeIt: string;
      welcomeEn: string;
      disabled: number[];
      newCode: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const sql = await getSql();
    const gate = await requireAdmin(sql, data.code);
    if (!gate.ok) return { ok: false as const, error: gate.error };
    const row = gate.row;
    const welcomeIt = String(data.welcomeIt ?? "")
      .replace(/[<>]/g, "")
      .trim();
    const welcomeEn = String(data.welcomeEn ?? "")
      .replace(/[<>]/g, "")
      .trim();
    if (
      welcomeIt.length > 500 ||
      welcomeEn.length > 500 ||
      welcomeIt.length < 8 ||
      welcomeEn.length < 8
    ) {
      return { ok: false as const, error: "welcome" };
    }
    const disabled = [
      ...new Set(
        (Array.isArray(data.disabled) ? data.disabled : [])
          .map((n) => num(n))
          .filter((n) => QUESTIONS.some((q) => q.id === n)),
      ),
    ].sort((a, b) => a - b);
    if (routeQuestions("rapido", disabled).length < 8)
      return { ok: false as const, error: "min-questions" };
    const lang: Lang = data.defaultLang === "en" ? "en" : "it";
    let nextHash = row.admin_code_hash;
    let changed = row.code_changed;
    const nextCode = String(data.newCode ?? "").trim();
    if (nextCode.length > 0 && envAdminCode()) return { ok: false as const, error: "code-env" };
    if (nextCode.length > 0) {
      if (nextCode.length < 6 || nextCode.length > 64)
        return { ok: false as const, error: "code-short" };
      nextHash = await hashCode(nextCode);
      changed = true;
    }
    await sql`
      update site_settings
      set admin_code_hash = ${nextHash},
          code_changed = ${changed},
          comments_enabled = ${data.commentsEnabled === true},
          premoderate = ${data.premoderate === true},
          stats_public = ${data.statsPublic === true},
          quiz_open = ${data.quizOpen === true},
          show_figures = ${data.showFigures === true},
          default_lang = ${lang},
          welcome_it = ${welcomeIt},
          welcome_en = ${welcomeEn},
          disabled_questions = ${disabled.join(",")}
      where id = 1
    `;
    return { ok: true as const, codeChanged: nextCode.length > 0 };
  });

export const moderateComment = createServerFn({ method: "POST" })
  .validator((data: { code: string; id: number; status: string }) => data)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const gate = await requireAdmin(sql, data.code);
    if (!gate.ok) return { ok: false as const, error: gate.error };
    const status = data.status === "visible" || data.status === "hidden" ? data.status : null;
    const id = num(data.id);
    if (!status || id <= 0) return { ok: false as const, error: "bad-answer" };
    await sql`
      update assessments
      set comment_status = ${status}
      where id = ${id} and comment is not null
    `;
    return { ok: true as const };
  });

export const getSharedPortrait = createServerFn({ method: "GET" })
  .validator((data: { token: string }) => data)
  .handler(async ({ data }) => {
    const token = typeof data.token === "string" ? data.token : "";
    if (!/^[A-Za-z0-9_-]{8,24}$/.test(token)) return { ok: false as const };
    const sql = await getSql();
    const settings = toPublic(normalizeSettings(await readSettings(sql)));
    const rows = await sql<
      Point4 & {
        profile_id: string;
        confidence: number;
        coherence: number;
        intensity: number;
        cautious: boolean;
        mode: string;
        created_at: unknown;
      }
    >`
      select e, a, c, s, profile_id, confidence, coherence, intensity, cautious, mode,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
      from assessments
      where share_token = ${token}
    `;
    const row = rows[0];
    if (!row) return { ok: false as const };
    const crowd = settings.statsPublic
      ? (await sql<Point4>`select e, a, c, s from assessments order by id desc limit 400`).map(
          toPoint,
        )
      : [];
    return {
      ok: true as const,
      showFigures: settings.showFigures,
      portrait: {
        ...toPoint(row),
        profileId: row.profile_id,
        confidence: num(row.confidence),
        coherence: num(row.coherence),
        intensity: num(row.intensity),
        cautious: asBool(row.cautious),
        mode: row.mode,
        createdAt: stamp(row.created_at),
      },
      crowd,
    };
  });

export const exportAssessments = createServerFn({ method: "POST" })
  .validator((data: { code: string }) => data)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const gate = await requireAdmin(sql, data.code);
    if (!gate.ok) return { ok: false as const, error: gate.error };
    const rows = await sql<Record<string, unknown>>`
      select id,
             to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at,
             lang, device, substr(visitor_key, 1, 6) as visitor, e, a, c, s, profile_id,
             confidence, intensity, coherence, cautious, mode, rating, comment_status, comment, answers
      from assessments
      order by id
    `;
    const head = [
      "id",
      "created_at",
      "lang",
      "device",
      "visitor",
      "e",
      "a",
      "c",
      "s",
      "profile_id",
      "confidence",
      "intensity",
      "coherence",
      "cautious",
      "mode",
      "rating",
      "comment_status",
      "comment",
      "answers",
    ];
    const lines = [head.join(",")];
    for (const r of rows) lines.push(head.map((k) => csvCell(r[k])).join(","));
    return { ok: true as const, csv: lines.join("\n"), count: rows.length };
  });
