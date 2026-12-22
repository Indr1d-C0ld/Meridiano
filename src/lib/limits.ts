/**
 * In-memory rate limits, per network address. Addresses are hashed with a salt
 * that lives only as long as the process: nothing is written to disk or logs.
 */
import { createHash, randomBytes } from "node:crypto";

export type Rule = { max: number; windowMs: number };

const HOUR = 3600_000;

export const RULES = {
  submit: { max: 30, windowMs: 24 * HOUR },
  feedback: { max: 30, windowMs: HOUR },
  erase: { max: 30, windowMs: HOUR },
  visit: { max: 120, windowMs: HOUR },
  funnel: { max: 60, windowMs: HOUR },
  /** Wrong admin codes only: a correct one never counts. */
  admin: { max: 8, windowMs: HOUR / 4 },
} satisfies Record<string, Rule>;

export type Action = keyof typeof RULES;

const MAX_KEYS = 20_000;

/** Fixed-window counter. `now` is injectable so it can be tested. */
export class Limiter {
  private hits = new Map<string, { n: number; until: number }>();

  constructor(private now: () => number = Date.now) {}

  private slot(key: string) {
    const slot = this.hits.get(key);
    if (slot && slot.until > this.now()) return slot;
    if (slot) this.hits.delete(key);
    return null;
  }

  blocked(key: string, rule: Rule) {
    return (this.slot(key)?.n ?? 0) >= rule.max;
  }

  add(key: string, rule: Rule) {
    const slot = this.slot(key);
    if (slot) {
      slot.n += 1;
      return;
    }
    if (this.hits.size >= MAX_KEYS) this.prune();
    this.hits.set(key, { n: 1, until: this.now() + rule.windowMs });
  }

  /** Count one hit; false when the window is already full. */
  take(key: string, rule: Rule) {
    if (this.blocked(key, rule)) return false;
    this.add(key, rule);
    return true;
  }

  private prune() {
    const now = this.now();
    for (const [key, slot] of this.hits) if (slot.until <= now) this.hits.delete(key);
    // Still full of live windows: drop the oldest entries.
    for (const key of this.hits.keys()) {
      if (this.hits.size < MAX_KEYS) break;
      this.hits.delete(key);
    }
  }
}

function plain(ip: string) {
  return ip
    .trim()
    .replace(/^\[|\]$/g, "")
    .replace(/^::ffff:(?=\d+\.)/i, "")
    .toLowerCase();
}

function isLocal(ip: string) {
  return (
    ip === "::1" ||
    /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) ||
    /^f[cd][0-9a-f]{2}:/.test(ip)
  );
}

/** One home or office is a /64 in IPv6: count it as a single address. */
function network(ip: string) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  if (tail === undefined) return left.slice(0, 4).join(":");
  const right = tail ? tail.split(":") : [];
  const zeros = Array.from({ length: Math.max(0, 8 - left.length - right.length) }, () => "0");
  return [...left, ...zeros, ...right].slice(0, 4).join(":");
}

/**
 * The visitor's address. X-Forwarded-For is believed only when the connection
 * comes from a local proxy, and only its LAST entry: that is the one the proxy
 * adds, whatever comes before was written by the client.
 */
export function clientAddress(peer: string | undefined, forwarded: string | undefined) {
  const direct = plain(peer ?? "");
  if (forwarded && (!direct || isLocal(direct))) {
    const last = plain(forwarded.split(",").pop() ?? "");
    if (last) return network(last);
  }
  return network(direct || "unknown");
}

const globalRef = globalThis as typeof globalThis & {
  __meridianoLimits__?: { limiter: Limiter; salt: Buffer };
};

function shared() {
  return (globalRef.__meridianoLimits__ ??= { limiter: new Limiter(), salt: randomBytes(16) });
}

function keyOf(action: Action, address: string) {
  return createHash("sha256").update(shared().salt).update(`${action}|${address}`).digest("base64");
}

export function allow(action: Action, address: string) {
  return shared().limiter.take(keyOf(action, address), RULES[action]);
}

export function isBlocked(action: Action, address: string) {
  return shared().limiter.blocked(keyOf(action, address), RULES[action]);
}

export function noteFailure(action: Action, address: string) {
  shared().limiter.add(keyOf(action, address), RULES[action]);
}

/** Declared crawlers, link previews and automation: they are not visitors. */
export function isBot(userAgent: string | undefined) {
  if (!userAgent) return true;
  return /bot|crawl|spider|slurp|headless|preview|fetch|monitor|lighthouse|facebookexternalhit|whatsapp|python|curl|wget|axios|node\b|java\/|go-http/i.test(
    userAgent,
  );
}
