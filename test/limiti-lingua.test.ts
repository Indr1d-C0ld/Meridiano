import { describe, expect, it } from "vitest";
import { Limiter, clientAddress, isBot } from "@/lib/limits";
import { fromAcceptLanguage, pickLang } from "@/lib/compass/pick-lang";
import { csvCell } from "@/lib/compass/records";

describe("limitatore", () => {
  it("blocca oltre il massimo e riapre a finestra scaduta", () => {
    let now = 0;
    const l = new Limiter(() => now);
    const rule = { max: 3, windowMs: 1000 };
    expect([1, 2, 3, 4].map(() => l.take("a", rule))).toEqual([true, true, true, false]);
    expect(l.take("b", rule)).toBe(true);
    now = 1000;
    expect(l.take("a", rule)).toBe(true);
  });
});

describe("indirizzo del visitatore", () => {
  it("dietro un proxy locale vale solo l'ultima voce, le altre le scrive il client", () => {
    expect(clientAddress("127.0.0.1", "1.2.3.4, 203.0.113.9")).toBe("203.0.113.9");
    expect(clientAddress("::ffff:127.0.0.1", "203.0.113.9")).toBe("203.0.113.9");
    expect(clientAddress("172.18.0.1", "203.0.113.9")).toBe("203.0.113.9");
  });
  it("senza proxy l'intestazione non conta", () => {
    expect(clientAddress("198.51.100.7", "1.2.3.4")).toBe("198.51.100.7");
    expect(clientAddress("172.32.0.1", "1.2.3.4")).toBe("172.32.0.1");
  });
  it("in IPv6 conta la rete /64", () => {
    const a = clientAddress("127.0.0.1", "2001:db8:1:2:aaaa::1");
    expect(clientAddress("127.0.0.1", "2001:db8:1:2:bbbb:1:2:3")).toBe(a);
    expect(clientAddress("127.0.0.1", "2001:db8:1:3::1")).not.toBe(a);
    expect(clientAddress("::1", "2001:db8::5")).toBe("2001:db8:0:0");
  });
});

it("riconosce i crawler e non i browser", () => {
  expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
  expect(isBot(undefined)).toBe(true);
  for (const ua of [
    "Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0",
    "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1",
  ])
    expect(isBot(ua)).toBe(false);
});

describe("lingua", () => {
  it("segue le preferenze del browser", () => {
    expect(fromAcceptLanguage("en-GB,en;q=0.9,it;q=0.5")).toBe("en");
    expect(fromAcceptLanguage("de,it;q=0.4,en;q=0.7")).toBe("en");
    expect(fromAcceptLanguage("it-IT,it;q=0.9,en;q=0.8")).toBe("it");
    expect(fromAcceptLanguage("de-DE,fr;q=0.8")).toBeNull();
    expect(fromAcceptLanguage("en;q=0,it")).toBe("it");
  });
  it("la scelta esplicita vince; altrimenti decide il sito", () => {
    expect(pickLang("it", "en")).toBe("it");
    expect(pickLang("xx", "en")).toBe("en");
    expect(pickLang(undefined, undefined)).toBeNull();
  });
});

it("nel CSV i commenti non diventano formule", () => {
  expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
  expect(csvCell("-1")).toBe("'-1");
  expect(csvCell(-12)).toBe("-12");
  expect(csvCell(null)).toBe("");
});
