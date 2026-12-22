// Browser test of the built server: `npm run build`, then
//   CHROME=/usr/bin/chromium npm run test:browser
// It starts .output on a free port with an in-memory database (nothing of yours
// is touched), runs the scenarios in parallel and exits 1 if any check fails.
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE_PATH = `/${(process.env.BASE_PATH ?? "").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");
const CODE = "prova-del-browser";
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
const port = await freePort();
const env = { ...process.env, PORT: String(port), HOST: "127.0.0.1", ADMIN_CODE: CODE };
delete env.DATABASE_URL;
delete env.PGLITE_DATA_DIR;
delete env.PGLITE_BACKUP_DIR;
const server = spawn(process.execPath, [".output/server/index.mjs"], { env, stdio: "inherit" });
const ORIGIN = `http://127.0.0.1:${port}`;
const B = ORIGIN + BASE_PATH;
async function ready(url) {
  for (let i = 0; i < 80; i += 1) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("il server non risponde");
}
/** Ask a server to stop, as systemd does: exit code and seconds taken. */
async function stop(child) {
  const t = Date.now();
  const code = await new Promise((resolve) => {
    const late = setTimeout(() => child.kill("SIGKILL"), 19_000);
    child.once("exit", (c) => {
      clearTimeout(late);
      resolve(c);
    });
    child.kill("SIGTERM");
  });
  return { code, seconds: (Date.now() - t) / 1000 };
}
await ready(B);

let failed = 0;
let passed = 0;
function check(name, ok, detail = "") {
  if (ok) passed += 1;
  else failed += 1;
  if (!ok) console.error(`✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  // Visits and funnel ignore automated browsers: look like an ordinary one.
  args: ["--disable-blink-features=AutomationControlled"],
});
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

async function open({ width = 1280, height = 850, locale = "it-IT", dark = false } = {}) {
  const phone = width < 700;
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    locale,
    userAgent: UA,
    colorScheme: dark ? "dark" : "light",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return { ctx, page, errors };
}

async function audit(page, name) {
  await page.waitForLoadState("networkidle");
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  check(`${name}: niente sbordi`, wide <= 0, `${wide}px`);
  await page.evaluate(axe);
  const bad = await page.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 120)}`),
  );
  check(`${name}: accessibilità`, bad.length === 0, bad.join(" | "));
}

/** Quick route from the keyboard; ends on the verdict page. */
async function answer(page, keys) {
  await page.goto(`${B}quiz?mode=rapido`);
  const step = page.locator('[aria-current="step"]');
  await step.waitFor();
  for (let i = 0; i < 24; i += 1) {
    await page.waitForTimeout(60); // no hand is faster than this
    await page.keyboard.press(String(keys[i % keys.length]));
    if (i < 23)
      await page.waitForFunction(
        (n) => document.querySelector('[aria-current="step"]')?.ariaLabel?.endsWith(` ${n}`),
        i + 2,
      );
  }
  await page.getByRole("button", { name: /vedi il verdetto|see the verdict/i }).click();
  await page.waitForURL(/result\?id=\d+/);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.getByText(/I tuoi dati|Your data/).waitFor();
}

const scenarios = {
  async "pagine, desktop"() {
    const { ctx, page, errors } = await open();
    for (const path of ["", "atlante", "stats", "metodo", "quiz", "admin"]) {
      await page.goto(B + path);
      await audit(page, path || "home");
    }
    check("nessun errore in console", errors.length === 0, errors.join(" | "));
    await ctx.close();
  },
  async "telefono e verdetto"() {
    const { ctx, page, errors } = await open({ width: 360, height: 760 });
    for (const path of ["", "stats", "metodo"]) {
      await page.goto(B + path);
      await audit(page, `telefono ${path || "home"}`);
    }
    await page.goto(`${B}quiz?mode=completo`);
    await page.locator('[aria-current="step"]').waitFor();
    await audit(page, "telefono, 60 affermazioni");
    await page.evaluate(() => sessionStorage.clear());
    const nav = page.locator("header nav:visible");
    const cut = await nav.evaluate((el) => el.scrollWidth - el.clientWidth);
    check("telefono: menu intero", cut <= 0, `${cut}px`);
    await answer(page, [4, 2, 5, 1, 4, 2]);
    await audit(page, "telefono verdetto");
    check("telefono: nessun errore in console", errors.length === 0, errors.join(" | "));
    await ctx.close();
  },
  async "verdetto: ritorno, giudizio, cancellazione"() {
    const { ctx, page, errors } = await open({ dark: true });
    await page.goto(`${B}quiz?mode=rapido`);
    await page.locator('[aria-current="step"]').waitFor();
    await page.keyboard.press("4");
    await page.waitForFunction(() => document.activeElement?.id === "affermazione");
    check("il fuoco segue l'affermazione", true);
    await audit(page, "questionario di notte");
    await answer(page, [5]);
    await audit(page, "verdetto di notte");
    check("tutte uguali: lettura cauta", await page.getByText(/Leggi il collocamento/).isVisible());
    const verdict = page.url();
    const shared = await page.locator("code").innerText();

    await page.getByRole("radio", { name: "4/5" }).click();
    await page.locator("textarea").fill("Commento di prova");
    await page.getByRole("button", { name: "Invia il giudizio" }).click();
    await page.getByText(/dopo l'approvazione/).waitFor();
    const stats = await (await fetch(`${B}stats`)).text();
    check("il commento aspetta l'approvazione", !stats.includes("Commento di prova"));

    await page.goto(B);
    await page.getByRole("link", { name: "Riapri il verdetto" }).click();
    await page.waitForURL(verdict);
    await page.goto(`${B}result`);
    await page.waitForURL(verdict);
    check("si torna al verdetto da home e da /result", true);
    check("il link condiviso funziona", (await fetch(shared)).status === 200);

    await page.getByRole("button", { name: "Cancella questo verdetto" }).click();
    await page.getByRole("button", { name: "Sì, cancella" }).click();
    await page.getByRole("heading", { name: "Cancellato" }).waitFor();
    check("cancellato: il link condiviso dà 404", (await fetch(shared)).status === 404);
    await page.goto(verdict);
    await page.getByText(/non è associato/).waitFor();
    await page.goto(B);
    await page.waitForLoadState("networkidle");
    check(
      "cancellato: sparisce il ritorno",
      (await page.getByRole("link", { name: "Riapri il verdetto" }).count()) === 0,
    );
    check("verdetto: nessun errore in console", errors.length === 0, errors.join(" | "));
    await ctx.close();
  },
  async lingua() {
    const { ctx, page, errors } = await open({ locale: "en-GB" });
    const html = async (headers) => (await fetch(`${B}atlante`, { headers })).text();
    const en = await html({ "accept-language": "en-GB,en;q=0.9" });
    check(
      "server: pagina in inglese",
      /<html lang="en"/.test(en) && en.includes("Meridiano · Atlas"),
    );
    check("server: senza preferenze, italiano", /<html lang="it"/.test(await html({})));
    check(
      "server: la scelta vince sul browser",
      /<html lang="it"/.test(await html({ "accept-language": "en", cookie: "meridiano-lang=it" })),
    );
    await page.goto(`${B}stats`);
    check("inglese da subito", (await page.locator("h1").innerText()) === "Observatory statistics");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "IT, italiano" }).click();
    await page.waitForFunction(() => document.title.includes("Statistiche"));
    await page.reload();
    check("la scelta resta", (await page.locator("html").getAttribute("lang")) === "it");
    check("lingua: nessun errore in console", errors.length === 0, errors.join(" | "));
    await ctx.close();
  },
  async "404 e anteprime"() {
    const { ctx, page } = await open();
    for (const path of ["nonesiste", "p/nonesiste1"]) {
      const res = await page.goto(B + path);
      check(`${path}: stato 404`, res.status() === 404, String(res.status()));
      check(`${path}: pagina in stile`, await page.getByText("Qui la carta finisce").isVisible());
      await audit(page, path);
    }
    const home = await (await fetch(B)).text();
    const image = home.match(/property="og:image" content="([^"]+)"/)?.[1] ?? "";
    if (process.env.SITE_URL)
      check("og:image assoluta", image.startsWith(new URL(process.env.SITE_URL).origin), image);
    check("una sola descrizione", home.split('name="description"').length === 2);
    await ctx.close();
  },
};

/** After the others: wrong codes lock the address, so nothing else can use the panel. */
async function adminScenario() {
  const { ctx, page } = await open();
  await page.goto(`${B}admin`);
  await page.waitForLoadState("networkidle");
  const enter = async (code) => {
    await page.locator("input[type=password]").fill(code);
    await page.getByRole("button", { name: "Entra" }).click();
  };
  await enter(CODE);
  await page.getByText("Dove si fermano").waitFor();
  const ends = await page.getByRole("listitem").filter({ hasText: "Verdetto" }).allInnerTexts();
  check("imbuto: due verdetti", ends.length === 1 && /\b2\b/.test(ends[0]), ends.join());
  const starts = await page.getByRole("listitem").filter({ hasText: "Prima risposta" }).innerText();
  check("imbuto: due inizi", /\b2\b/.test(starts), starts);
  const visits = await page.locator("dl > div").filter({ hasText: "Visite totali" }).innerText();
  check("le visite si contano", Number(visits.match(/\d+/)?.[0]) > 5, visits);
  await audit(page, "amministrazione");
  await page.getByRole("button", { name: "Esci" }).click();
  for (let i = 0; i < 8; i += 1) {
    await enter(`sbagliato-${i}`);
    await page.waitForLoadState("networkidle");
  }
  await enter(CODE);
  await page.getByText(/Troppi tentativi/).waitFor();
  check("codici sbagliati: pannello bloccato", true);
  // The lock is per address, as reported by the proxy in its (last) entry.
  await ctx.setExtraHTTPHeaders({ "x-forwarded-for": "127.0.0.1, 203.0.113.9" });
  await enter(CODE);
  await page.getByText("Dove si fermano").waitFor();
  check("un altro indirizzo entra", true);
  await ctx.close();
}

/** A database on disk, stopped while it writes its first copy, then started again. */
async function shutdownScenario() {
  const dir = mkdtempSync(join(tmpdir(), "meridiano-prova-"));
  try {
    for (const giro of ["primo avvio", "riavvio"]) {
      const p = await freePort();
      const child = spawn(process.execPath, [".output/server/index.mjs"], {
        env: {
          ...env,
          PORT: String(p),
          PGLITE_DATA_DIR: join(dir, "data"),
          PGLITE_BACKUP_DIR: join(dir, "copie"),
        },
        stdio: "inherit",
      });
      try {
        await ready(`http://127.0.0.1:${p}${BASE_PATH}stats`);
      } finally {
        const { code, seconds } = await stop(child);
        check(`chiusura pulita, ${giro}`, code === 0 && seconds < 15, `${code}, ${seconds} s`);
      }
      const copie = readdirSync(join(dir, "copie"));
      check(
        `copia intera, ${giro}`,
        copie.length === 1 && copie[0].endsWith(".tar.gz") && !copie[0].startsWith("."),
        copie.join(),
      );
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function run(name, fn) {
  try {
    await fn();
  } catch (e) {
    check(name, false, e.message.split("\n").slice(0, 4).join(" "));
  }
}
try {
  await Promise.all([
    ...Object.entries(scenarios).map(([name, fn]) => run(name, fn)),
    run("chiusura", shutdownScenario),
  ]);
  await run("amministrazione", adminScenario);
} finally {
  await browser.close();
  const { code, seconds } = await stop(server);
  check("il server si chiude da solo", code === 0 && seconds < 8, `codice ${code}, ${seconds} s`);
}
console.log(`${passed} controlli riusciti, ${failed} falliti`);
process.exit(failed ? 1 : 0);
