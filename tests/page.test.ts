import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import data from "../src/content/profile.json";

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

  test("has no phone number in the HTML", () => {
    const text = html.replace(/<[^>]+>/g, " ").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " "); // ISO dates are not phone numbers
    expect(text).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });

  test("has title, description, canonical and og:title", () => {
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/anurudh-puthalath\.github\.io\/"/);
    expect(html).toMatch(/<meta property="og:title" content="[^"]+"/);
  });
});
