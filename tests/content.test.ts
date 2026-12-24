import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { profileSchema } from "../src/content/schema";
import { neverWords, notProminentWords, phoneNumbers } from "./guard";

const raw = readFileSync(new URL("../src/content/profile.json", import.meta.url), "utf8");
const data = JSON.parse(raw);

describe("profile content", () => {
  test("profile.json parses against profileSchema", () => {
    expect(() => profileSchema.parse(data)).not.toThrow();
  });

  test("rejects a profile missing hero.sentence", () => {
    const broken = structuredClone(data);
    delete broken.hero.sentence;
    const result = profileSchema.safeParse(broken);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path.join("."))).toContain("hero.sentence");
  });

  test("contains no phone number", () => {
    expect(phoneNumbers(raw)).toEqual([]);
  });

  test("never names a blocked word", () => {
    expect(neverWords(raw)).toEqual([]);
  });

  test("rejects a misspelt key instead of dropping it", () => {
    const broken = structuredClone(data);
    broken.work[0].sumary = broken.work[0].summary;
    delete broken.work[0].summary;
    expect(profileSchema.safeParse(broken).success).toBe(false);
  });

  test("keeps telephony terms out of every heading, title and summary", () => {
    const p = profileSchema.parse(data);
    const prominent = [
      p.role,
      p.hero.sentence,
      p.meta.title,
      p.meta.description,
      ...p.work.flatMap((job) => [job.title, job.summary ?? "", ...job.groups.flatMap((g) => [g.title, g.summary ?? ""])]),
      ...p.stats.flatMap((s) => [s.value, s.label]),
      ...p.projects.map((pr) => pr.name),
      ...p.skills.map((s) => s.title),
    ].join(" | ");
    expect(notProminentWords(prominent)).toEqual([]);
  });

  test("has three to five results, each a figure and a plain label", () => {
    const p = profileSchema.parse(data);
    expect(p.stats.length).toBeGreaterThanOrEqual(3);
    expect(p.stats.length).toBeLessThanOrEqual(5);
    for (const s of p.stats) expect(s.value).toMatch(/\d/);
  });

  test("location is Hyderabad, open to Bengaluru and the UAE", () => {
    const p = profileSchema.parse(data);
    expect(p.contact.location.base).toBe("Hyderabad");
    expect(p.contact.location.openTo).toEqual(["Bengaluru", "the UAE"]);
  });
});
