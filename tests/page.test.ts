import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import data from "../src/content/profile.json";
import { neverWords, phoneNumbers } from "./guard";
import { advanceEm } from "../src/lib/wordmark";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");

describe("built page", () => {
  test("page is English and noindexed", () => {
    expect(html).toMatch(/<html[^>]*lang="en"/);
    expect(html).toMatch(/<meta name="robots" content="noindex/);
  });

  test("shows name, both employers and the mailto link", () => {
    expect(html).toContain(data.name);
    for (const job of data.work) expect(html).toContain(job.company);
    expect(html).toContain(`mailto:${data.contact.email}`);
  });

  test("renders one details row per job", () => {
    expect(html.match(/<details/g)?.length).toBe(data.work.length);
  });

  test("puts every bullet and skill in the HTML, so it reads without JavaScript", () => {
    const bullets = data.work.flatMap((j) => j.groups.flatMap((g) => g.bullets));
    const skills = data.skills.flatMap((s) => s.items);
    const plain = html.replace(/&amp;/g, "&").replace(/&#39;/g, "'");
    for (const t of [...bullets, ...skills]) expect(plain).toContain(t);
  });

  test("names no blocked word in the built page", () => {
    expect(neverWords(html.replace(/<[^>]+>/g, " "))).toEqual([]);
  });

  test("has no phone number in the HTML", () => {
    const text = html.replace(/<[^>]+>/g, " ").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " "); // ISO dates are not phone numbers
    expect(phoneNumbers(text)).toEqual([]);
  });

  test("has title, description, canonical and og:title", () => {
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/anurudh-puthalath\.github\.io\/"/);
    expect(html).toMatch(/<meta property="og:title" content="[^"]+"/);
  });
});

describe("hero", () => {
  const hero = html.slice(html.indexOf('id="top"'), html.indexOf('id="work"'));

  test("sets the name as the h1, one line per word", () => {
    expect(hero).toMatch(/<h1[^>]*aria-label="Anurudh Puthalath"/);
    expect(hero.match(/class="wm__line"/g)?.length).toBe(2);
  });

  test("draws four guides per line, hidden from screen readers", () => {
    expect(hero.match(/class="wm__guide"/g)?.length).toBe(8);
    expect(hero).toMatch(/class="wm__guides" aria-hidden="true"/);
  });

  test("readouts state the font's real metrics", () => {
    for (const r of ["Ascender 800", "Cap height 700", "x-height 520", "Baseline 0"]) expect(hero).toContain(r);
    expect(hero).not.toContain("Descender");
  });

  test("names the face and its units in a caption strip", () => {
    expect(hero).toContain("Hedvig Letters Serif, units of 1000");
  });

  test("carries only the name, one sentence and the actions", () => {
    expect(hero.match(/<p\b/g)?.length).toBe(2);
    expect(hero).toContain(data.hero.sentence);
    expect(hero).toMatch(/class="btn btn--primary[^"]*" href="mailto:/);
  });
});

describe("sections", () => {
  const { readdirSync } = require("node:fs") as typeof import("node:fs");
  const dir = new URL("../dist/_astro/", import.meta.url);
  const css = readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => readFileSync(new URL(f, dir), "utf8")).join("\n");

  test("closed rows keep their detail out of layout", () => {
    expect(css).toMatch(/\.row:not\(\[open\]\)\s*\.row__body\s*\{\s*display:\s*none/);
  });

  test("heading dimension lines start undrawn only when the reveal script has run", () => {
    expect(css).toMatch(/\.js-reveal [^{]*h2:not\(\.is-in\) \.dim__line\{transform:scaleX\(0\)/);
    expect(html).toContain("js-reveal");
  });

  test("the title block fills a three-by-three grid", () => {
    const block = html.slice(html.indexOf('class="titleblock"'));
    expect(block.match(/<dt>/g)?.length).toBe(9);
  });

  test("each section heading carries a dimension line labelled with its true width in font units", () => {
    const heads = [...html.matchAll(/<h2[^>]*>([^<]+)<span class="dim"[^>]*>.*?<span class="dim__label">(\d+)<\/span>/g)];
    expect(heads.map((m) => m[1].trim())).toEqual(["Work since 2021", "SmartPass", "Skills and education"]);
    for (const [, text, label] of heads) expect(Number(label)).toBe(Math.round(advanceEm(text.trim(), -0.022) * 1000));
  });

  test("the margin ruler links every section", () => {
    const ruler = html.slice(html.indexOf('class="ruler"'), html.indexOf("</nav>", html.indexOf('class="ruler"')));
    expect([...ruler.matchAll(/href="#([a-z]+)"/g)].map((m) => m[1])).toEqual(["work", "projects", "skills", "contact"]);
  });
});

describe("link previews and search", () => {
  const distFile = (f: string) => new URL(`../dist/${f}`, import.meta.url);

  test("og:image is an absolute 1200x630 PNG", () => {
    expect(html).toMatch(/<meta property="og:image" content="https:\/\/anurudh-puthalath\.github\.io\/og\.png"/);
    expect(html).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
    const png = readFileSync(distFile("og.png"));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test("Person structured data names the profiles", () => {
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    const person = JSON.parse(json ?? "{}");
    expect(person["@type"]).toBe("Person");
    expect(person.name).toBe(data.name);
    expect(person.sameAs).toEqual([data.contact.linkedin, data.contact.github]);
  });

  test("robots.txt and sitemap.xml are built", () => {
    expect(readFileSync(distFile("robots.txt"), "utf8")).toContain("Sitemap: https://anurudh-puthalath.github.io/sitemap.xml");
    expect(readFileSync(distFile("sitemap.xml"), "utf8")).toContain("<loc>https://anurudh-puthalath.github.io/</loc>");
  });
});

test("Resume links point at the PDF in the nav, hero and title block", () => {
  expect(html.match(/href="\/resume\.pdf" download/g)?.length).toBe(3);
});

describe("capacity figure", () => {
  const work = html.slice(html.indexOf('id="work"'), html.indexOf('id="projects"'));

  test("Work carries the Capacity figure with a caption and its read-out", () => {
    expect(work).toMatch(/<figure[^>]*class="figure"/);
    expect(work).toMatch(/data-hairline-slot="capacity"/);
    expect(work).toMatch(/<figcaption/);
    expect(work).toMatch(/data-hairline-read/);
  });

  test("loads the engine, the mount shim and the figure, the figure as a module", () => {
    expect(html).toMatch(/<script[^>]*src="\/figures\/hairline-kernel\.js"/);
    expect(html).toMatch(/<script[^>]*src="\/figures\/embed\.js"/);
    expect(html).toMatch(/<script type="module" src="\/figures\/capacity\.js"/);
  });
});

describe("gate figure", () => {
  const projects = html.slice(html.indexOf('id="projects"'), html.indexOf('id="skills"'));

  test("SmartPass carries the Gate figure with a caption and its read-out", () => {
    expect(projects).toMatch(/data-hairline-slot="gate"/);
    expect(projects).toMatch(/<figcaption/);
    expect(projects).toMatch(/data-hairline-read/);
    expect(html).toMatch(/<script type="module" src="\/figures\/gate\.js"/);
  });
});
