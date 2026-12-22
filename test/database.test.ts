import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { expect, it } from "vitest";
import { getSql, type Sql } from "@/lib/db";
import { countStep, eraseVerdict, eraseVisitor, readFunnel } from "@/lib/compass/records";

const ANNA = "anna-0000-0000-0000";
const BRUNO = "bruno-000-0000-0000";

async function verdict(sql: Sql, visitor: string) {
  const rows = await sql<{ id: number }>`
    insert into assessments (lang, visitor_key, device, e, a, c, s, profile_id, confidence)
    values ('it', ${visitor}, 'desktop', 1, 2, 3, 4, 'third-way', 50) returning id
  `;
  return rows[0].id;
}
const count = async (sql: Sql, visitor: string) =>
  (
    await sql<{ n: number }>`
    select count(*)::int as n from assessments where visitor_key = ${visitor}`
  )[0].n;

it("ognuno cancella solo i propri verdetti", async () => {
  const sql = await getSql();
  const [a1, a2] = [await verdict(sql, ANNA), await verdict(sql, ANNA)];
  const b = await verdict(sql, BRUNO);
  expect(await eraseVerdict(sql, b, ANNA)).toBe(0);
  expect(await eraseVerdict(sql, a1, ANNA)).toBe(1);
  expect(await count(sql, ANNA)).toBe(1);
  expect(await eraseVisitor(sql, ANNA)).toBe(1);
  expect(await eraseVerdict(sql, a2, ANNA)).toBe(0);
  expect(await count(sql, BRUNO)).toBe(1);
});

it("l'imbuto somma i passaggi per percorso", async () => {
  const sql = await getSql();
  await countStep(sql, "rapido", 0);
  await countStep(sql, "rapido", 0);
  await countStep(sql, "rapido", 100);
  const rows = await readFunnel(sql);
  expect(rows.find((r) => r.mode === "rapido")?.steps).toEqual({
    0: 2,
    25: 0,
    50: 0,
    75: 0,
    100: 1,
  });
  expect(rows.find((r) => r.mode === "completo")?.steps[0]).toBe(0);
});

it("l'aggiornamento di un archivio 3.0 scollega le visite e conserva i conteggi", async () => {
  const db = new PGlite();
  const files = readdirSync("migrations").sort();
  const run = (f: string) => db.exec(readFileSync(`migrations/${f}`, "utf8"));
  for (const f of files.filter((f) => f < "0005")) await run(f);
  await db.exec(`
    insert into visits (visitor_key, path, lang, device) values
      ('${ANNA}', '/', 'it', 'desktop'), ('${ANNA}', '/quiz', 'it', 'desktop'),
      ('${BRUNO}', '/', 'it', 'mobile');
    insert into assessments (lang, visitor_key, device, e, a, c, s, profile_id, confidence)
      values ('it', '${ANNA}', 'desktop', 0, 0, 0, 0, 'third-way', 50);`);
  for (const f of files.filter((f) => f >= "0005")) await run(f);
  const q = async <T>(text: string) => (await db.query<T>(text)).rows[0];
  expect(
    await q(
      `select count(*)::int as visits, count(distinct visitor_key)::int as people from visits`,
    ),
  ).toEqual({ visits: 3, people: 2 });
  expect(
    await q(`select count(*)::int as n from visits v join assessments a using (visitor_key)`),
  ).toEqual({ n: 0 });
  expect(await q(`select count(*)::int as n from assessments`)).toEqual({ n: 1 });
  expect(await q(`select premoderate from site_settings`)).toEqual({ premoderate: true });
  await db.close();
});
