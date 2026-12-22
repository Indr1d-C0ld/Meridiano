/** Small database operations that take the client as an argument, so tests can run them. */
import type { Sql } from "@/lib/db";
import { STEPS, type FunnelRow, type Step } from "@/lib/compass/funnel";
import { MODES, type Mode } from "@/lib/compass/questions";

/** Delete one verdict (answers, rating, comment and share link), only for its owner. */
export async function eraseVerdict(sql: Sql, id: number, visitor: string): Promise<number> {
  const rows = await sql<{ id: number }>`
    delete from assessments where id = ${id} and visitor_key = ${visitor} returning id
  `;
  return rows.length;
}

/** Delete everything stored under this browser's identifier. */
export async function eraseVisitor(sql: Sql, visitor: string): Promise<number> {
  const rows = await sql<{ id: number }>`
    delete from assessments where visitor_key = ${visitor} returning id
  `;
  return rows.length;
}

export async function countStep(sql: Sql, mode: Mode, step: Step): Promise<void> {
  await sql`
    insert into quiz_funnel (mode, step, n) values (${mode}, ${step}, 1)
    on conflict (day, mode, step) do update set n = quiz_funnel.n + 1
  `;
}

/** Totals of the last 30 days, per route. */
export async function readFunnel(sql: Sql): Promise<FunnelRow[]> {
  const rows = await sql<{ mode: string; step: number; n: number }>`
    select mode, step, sum(n)::int as n
    from quiz_funnel
    where day >= current_date - 29
    group by mode, step
  `;
  return MODES.map((mode) => ({
    mode,
    steps: Object.fromEntries(
      STEPS.map((step) => [
        step,
        Number(rows.find((r) => r.mode === mode && Number(r.step) === step)?.n ?? 0),
      ]),
    ) as Record<Step, number>,
  }));
}

/** CSV cell. Free text that a spreadsheet would run as a formula is defused. */
export function csvCell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
