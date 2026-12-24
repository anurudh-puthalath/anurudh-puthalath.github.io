import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createServer, type Server } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import type { Browser } from "puppeteer-core";

// Real-browser checks on the built page. They run where a Chrome is installed (locally and on GitHub's runners).
const CHROME = ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"].find(existsSync);
const DIST = new URL("../dist", import.meta.url).pathname;
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".pdf": "application/pdf" };

let server: Server, browser: Browser, base = "";

describe.skipIf(!CHROME)("on a phone", () => {
  beforeAll(async () => {
    server = createServer((req, res) => {
      const path = join(DIST, decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/\/$/, "/index.html"));
      if (!existsSync(path)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" }).end(readFileSync(path));
    }).listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://localhost:${(server.address() as { port: number }).port}/`;
    const puppeteer = (await import("puppeteer-core")).default;
    browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
  }, 30_000);

  afterAll(async () => { await browser?.close(); server?.close(); });

  const open = async (width: number, height: number, phone = false) => {
    const page = await browser.newPage();
    await page.setViewport({ width, height, isMobile: phone, hasTouch: phone });
    await page.goto(base, { waitUntil: "networkidle0" });
    return page;
  };

  test("tapping a token of the name shows its token ID", async () => {
    const page = await open(390, 844, true);
    const at = await page.$$eval("h1 .tok", (els) => { const b = els[2].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    await page.touchscreen.tap(at.x, at.y);
    await new Promise((r) => setTimeout(r, 400));
    expect(await page.$eval(".tokread", (e) => e.textContent)).toMatch(/udh.*115904/);
  }, 30_000);

  test("at 320 px no contact link spills out of the list", async () => {
    const page = await open(320, 700, true);
    const { n, spill } = await page.$$eval(".contact dd a", (as) => ({ n: as.length, spill: as.filter((a) => a.getBoundingClientRect().right > a.closest("dl")!.getBoundingClientRect().right + 0.5).map((a) => a.textContent) }));
    expect(n).toBeGreaterThanOrEqual(4);
    expect(spill).toEqual([]);
  }, 30_000);

  test("at 320 px nothing scrolls sideways", async () => {
    const page = await open(320, 700, true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }, 30_000);

  test("the name never grows as the screen narrows past 640 px", async () => {
    const size = async (w: number) => (await open(w, 800)).$eval("h1", (e) => parseFloat(getComputedStyle(e).fontSize));
    expect(await size(600)).toBeLessThanOrEqual(await size(1280));
  }, 30_000);

  test("at 1280 by 800 the name, sentence and primary action are above the fold, beside the figure", async () => {
    const page = await open(1280, 800);
    const r = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      return { action: box(".btn--primary").bottom, text: box(".hero__text").right, fig: box(".hero .figure").left, figTop: box(".hero .figure").top };
    });
    expect(r.action).toBeLessThanOrEqual(800);
    expect(r.fig).toBeGreaterThanOrEqual(r.text);
    expect(r.figTop).toBeLessThan(800);
  }, 30_000);

  test("on a phone the figure comes after the actions", async () => {
    const page = await open(390, 844, true);
    const r = await page.evaluate(() => ({ action: document.querySelector(".hero .actions")!.getBoundingClientRect().bottom, fig: document.querySelector(".hero .figure")!.getBoundingClientRect().top }));
    expect(r.fig).toBeGreaterThan(r.action);
  }, 30_000);

  const frameXs = (page: import("puppeteer-core").Page) =>
    page.$$eval('[data-hairline-slot="pipeline"] ellipse', (els) => els.filter((e) => Number(e.getAttribute("rx")) > 0).map((e) => e.getAttribute("cx")).join(","));

  test("the pipeline streams on its own while it is on screen", async () => {
    const page = await open(1280, 800);
    const a = await frameXs(page);
    await new Promise((r) => setTimeout(r, 400));
    expect(await frameXs(page)).not.toBe(a);
  }, 30_000);

  test("under reduced motion the pipeline stands still", async () => {
    const page = await browser.newPage();
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(base, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 300));
    const a = await frameXs(page);
    await new Promise((r) => setTimeout(r, 400));
    expect(await frameXs(page)).toBe(a);
  }, 30_000);

  test("scrolling past the pipeline carries the call to the agent, with no hand on it", async () => {
    const page = await open(390, 844, true);
    const read = () => page.$eval('.hero [data-hairline-read]', (e) => e.textContent);
    expect(await read()).not.toBe("AI agent");
    await page.evaluate(() => { const r = document.querySelector(".hero .figure__stage")!.getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight * 0.15); });
    await new Promise((r) => setTimeout(r, 400));
    expect(await read()).toBe("AI agent");
  }, 30_000);

  test("scrolling through Work adds servers to the rack", async () => {
    const page = await open(390, 844, true);
    const read = () => page.$eval('#work [data-hairline-read]', (e) => e.textContent);
    await page.evaluate(() => { const r = document.querySelector("#work .figure__stage")!.getBoundingClientRect(); scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight * 0.8); });
    await new Promise((r) => setTimeout(r, 400));
    const low = Number(await read());
    await page.evaluate(() => scrollBy(0, innerHeight * 0.6));
    await new Promise((r) => setTimeout(r, 400));
    expect(Number(await read())).toBeGreaterThan(low);
  }, 30_000);
});

