import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import data from "../src/content/profile.json";
import { neverWords, phoneNumbers } from "./guard";
import { tokenize, tokenCount } from "../src/lib/tokenizer";

const text = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'");
const ids = (h: string) => [...h.matchAll(/<span class="tok"[^>]*data-id="(\d+)"/g)].map((m) => Number(m[1]));

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const cssDir = new URL("../dist/_astro/", import.meta.url);
const css = readdirSync(cssDir).filter((f) => f.endsWith(".css")).map((f) => readFileSync(new URL(f, cssDir), "utf8")).join("\n");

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
  const h1 = hero.slice(hero.indexOf("<h1"), hero.indexOf("</h1>"));
  const claim = hero.slice(hero.indexOf('class="hero__claim'), hero.indexOf("</p>", hero.indexOf('class="hero__claim')));

  test("sets the name as the h1, split into its real tokens", () => {
    expect(text(h1).replace(/^[^>]*>/, "")).toBe(data.name);
    expect(ids(h1)).toEqual(tokenize(data.name).map((t) => t.id));
  });

  test("sets the sentence in its real tokens", () => {
    expect(text(claim).replace(/^[^>]*>/, "")).toBe(data.hero.sentence);
    expect(ids(claim)).toEqual(tokenize(data.hero.sentence).map((t) => t.id));
  });

  test("names the tokenizer and the name's token count", () => {
    expect(hero).toContain(`${tokenize(data.name).length} tokens`);
    expect(hero).toContain("o200k_base");
  });

  test("carries only the name, one sentence and the actions", () => {
    expect(hero.match(/<p\b/g)?.length).toBe(2);
    expect(hero).toMatch(/class="btn btn--primary[^"]*" href="mailto:/);
  });

  test("carries the Pipeline figure with its read-out", () => {
    expect(hero).toMatch(/data-hairline-slot="pipeline"/);
    expect(hero).toMatch(/data-hairline-read/);
    expect(html).toMatch(/<script type="module" src="\/figures\/pipeline\.js"/);
  });

  test("the stream sweep is off under reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce\)\{[^}]*\.tok[^{]*\{[^}]*animation:none/);
  });
});

describe("sections", () => {
  test("closed rows keep their detail out of layout", () => {
    expect(css).toMatch(/\.row:not\(\[open\]\)\s*\.row__body\s*\{\s*display:\s*none/);
  });

  test("each section heading carries its real token count", () => {
    const heads = [...html.matchAll(/<h2[^>]*>([^<]+)<span class="tc"[^>]*>(\d+) tokens?<\/span>/g)];
    expect(heads.map((m) => m[1].trim())).toEqual(["Work since 2021", "SmartPass", "Skills and education", "Contact"]);
    for (const [, t, n] of heads) expect(Number(n)).toBe(tokenCount(t.trim()));
    expect(html).toContain(">1 token</span>");
  });

  test("keeps none of the drawing-sheet devices", () => {
    for (const c of ["ruler", "dim__line", "wm__guide", "crop", "titleblock", "sheet"]) expect(html).not.toMatch(new RegExp(`class="[^"]*\\b${c}\\b`));
    expect(css).not.toMatch(/\.ruler|\.dim__|\.crop|\.titleblock/);
  });

  test("the contact list names every way to reach me", () => {
    const contact = html.slice(html.indexOf('id="contact"'));
    expect([...contact.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1])).toEqual(["Email", "LinkedIn", "GitHub", "Resume", "Based in", "Open to"]);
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

test("Resume links point at the PDF in the nav, hero and contact list", () => {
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
