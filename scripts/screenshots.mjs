// Screenshots for the README and the share card (public/og.jpg).
// The README uses WebP copies of these PNGs (docs/img/*.webp, quality 82).
//
//   npm run dev                       # in another terminal (data in memory)
//   CHROME=/usr/bin/chromium npm run screenshots
//
// BASE_URL defaults to http://localhost:8080/. With an empty database the
// crowd-based sections (percentiles, minorities, statistics) stay empty: run
// the questionnaire a few times first, or point BASE_URL at a live instance.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:8080/").replace(/\/?$/, "/");
const OUT = "docs/img";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});

async function page(opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.viewport ?? { width: 1440, height: 900 },
    deviceScaleFactor: opts.scale ?? 1,
    colorScheme: opts.dark ? "dark" : "light",
    isMobile: opts.mobile ?? false,
    hasTouch: opts.mobile ?? false,
  });
  await ctx.addInitScript(
    ([dark, lang]) => {
      localStorage.setItem("meridiano-theme", dark ? "dark" : "light");
      localStorage.setItem("meridiano-lang", lang);
    },
    [opts.dark ?? false, opts.lang ?? "it"],
  );
  return { ctx, p: await ctx.newPage() };
}

async function settle(p) {
  await p.waitForLoadState("networkidle");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1600); // entrance animations
}

/** Answers the quick route with a fixed, plausible pattern; returns the verdict URL. */
async function takeQuiz(p) {
  await p.goto(`${BASE}quiz?mode=rapido`);
  await settle(p);
  const keys = [4, 2, 5, 1, 4, 2, 2, 4, 1, 5, 2, 4, 5, 1, 4, 2, 2, 4, 4, 2, 5, 1, 4, 2];
  for (const k of keys) {
    await p.keyboard.press(String(k));
    await p.waitForTimeout(420);
  }
  await p.getByRole("button", { name: /verdetto|verdict/i }).click();
  await p.waitForURL(/result\?id=/);
  await settle(p);
  return p.url();
}

await mkdir(OUT, { recursive: true });

{
  const { ctx, p } = await page();
  await p.goto(BASE);
  await settle(p);
  await p.screenshot({ path: `${OUT}/home.png` });

  await p.goto(`${BASE}quiz?mode=completo`);
  await settle(p);
  await p.keyboard.press("4");
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/questionario.png` });
  await p.evaluate(() => sessionStorage.clear());

  const verdict = await takeQuiz(p);
  await p.screenshot({ path: `${OUT}/verdetto.png` });
  for (const [name, heading] of [
    ["lettura", /Lettura/],
    ["tensioni", /Tensioni interne/],
    ["temi", /Carta dei temi/],
    ["ritratto", /Le famiglie più vicine/],
  ]) {
    await p.getByRole("heading", { name: heading }).first().scrollIntoViewIfNeeded();
    await p.evaluate(() => window.scrollBy(0, -90));
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/verdetto-${name}.png` });
  }

  await p.getByRole("heading", { name: /I tuoi dati/ }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/verdetto-dati.png` });
  await p.goto(`${BASE}fuori-dalla-carta`);
  await settle(p);
  await p.screenshot({ path: `${OUT}/fuori-carta.png` });

  await p.goto(`${BASE}atlante`);
  await settle(p);
  await p.screenshot({ path: `${OUT}/atlante.png` });
  await p.locator("#radical-liberal").scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, -100));
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/atlante-tavole.png` });

  await p.goto(`${BASE}stats`);
  await settle(p);
  await p.screenshot({ path: `${OUT}/statistiche.png` });
  await p.getByRole("heading", { name: /dividono/ }).scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, -90));
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/statistiche-divisive.png` });

  await p.goto(`${BASE}metodo`);
  await settle(p);
  await p.screenshot({ path: `${OUT}/metodo.png` });

  // dark theme, same verdict (same browser context = same visitor)
  await p.evaluate(() => localStorage.setItem("meridiano-theme", "dark"));
  await ctx.addInitScript(() => localStorage.setItem("meridiano-theme", "dark"));
  await p.goto(verdict);
  await settle(p);
  await p.screenshot({ path: `${OUT}/verdetto-notte.png` });
  await ctx.close();
}

{
  // share card: the home hero at 1200×630
  const { ctx, p } = await page({ viewport: { width: 1200, height: 630 } });
  await p.goto(BASE);
  await settle(p);
  await p.screenshot({ path: "public/og.jpg", type: "jpeg", quality: 88 });
  await ctx.close();
}

{
  const { ctx, p } = await page({ viewport: { width: 390, height: 844 }, scale: 2, mobile: true });
  await takeQuiz(p);
  await p.screenshot({ path: `${OUT}/mobile-verdetto.png` });
  await p.goto(`${BASE}quiz?mode=completo`);
  await settle(p);
  await p.screenshot({ path: `${OUT}/mobile-questionario.png` });
  await ctx.close();
}

await browser.close();
console.log(`screenshots in ${OUT}/ and public/og.jpg`);
