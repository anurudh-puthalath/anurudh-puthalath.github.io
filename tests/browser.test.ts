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

  test("tapping a letter of the name keeps its measurement on screen", async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(base, { waitUntil: "networkidle0" });
    // the centre of the "h" that ends "Anurudh"
    const at = await page.evaluate(() => {
      const node = document.querySelector(".wm__word")!.firstChild!;
      const r = document.createRange(); r.setStart(node, 6); r.setEnd(node, 7);
      const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    });
    await page.touchscreen.tap(at.x, at.y);
    await new Promise((r) => setTimeout(r, 400));
    expect(await page.$eval(".wm__measure-label", (e) => e.textContent)).toMatch(/^h \d+$/);
  }, 30_000);

  test("at 320 px no title-block link spills out of its cell", async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 320, height: 700, isMobile: true, hasTouch: true });
    await page.goto(base, { waitUntil: "networkidle0" });
    const spill = await page.$$eval(".titleblock dd a", (as) => as.filter((a) => a.getBoundingClientRect().right > a.closest("div")!.getBoundingClientRect().right).map((a) => a.textContent));
    expect(spill).toEqual([]);
  }, 30_000);

  test("at 320 px the visible readouts do not overlap", async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 320, height: 700, isMobile: true, hasTouch: true });
    await page.goto(base, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 900));
    const hits = await page.$$eval(".wm__readout", (els) => {
      const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
      let n = 0;
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j];
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) n++;
      }
      return n;
    });
    expect(hits).toBe(0);
  }, 30_000);

  test("the name never grows as the screen narrows past 640 px", async () => {
    const size = async (w: number) => {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: 800 });
      await page.goto(base, { waitUntil: "networkidle0" });
      return page.$eval(".wm", (e) => parseFloat(getComputedStyle(e).fontSize));
    };
    expect(await size(600)).toBeLessThanOrEqual(await size(1280));
  }, 30_000);

  test("on a wide screen the ruler's marker follows the scroll, and on a phone the ruler is hidden", async () => {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(base, { waitUntil: "networkidle0" });
    const y = () => page.$eval(".ruler__marker", (e) => new DOMMatrix(getComputedStyle(e).transform).m42);
    const top = await y();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await new Promise((r) => setTimeout(r, 300));
    expect(await y()).toBeGreaterThan(top + 100);
    const phone = await browser.newPage();
    await phone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await phone.goto(base, { waitUntil: "networkidle0" });
    expect(await phone.$eval(".ruler", (e) => getComputedStyle(e).display)).toBe("none");
  }, 30_000);
});

