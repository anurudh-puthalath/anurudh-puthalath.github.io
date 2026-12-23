import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { profileSchema } from "../src/content/schema";

const raw = readFileSync(new URL("../src/content/profile.json", import.meta.url), "utf8");
const data = JSON.parse(raw);

describe("profile content", () => {
  test("profile.json parses against profileSchema", () => {
    expect(() => profileSchema.parse(data)).not.toThrow();
  });

  test("rejects a profile missing hero.headline", () => {
    const broken = structuredClone(data);
    delete broken.hero.headline;
    const result = profileSchema.safeParse(broken);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path.join("."))).toContain("hero.headline");
  });

  test("contains no phone number", () => {
    expect(raw).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });

  test("never says Civil or Mumbai", () => {
    expect(raw).not.toMatch(/civil/i);
    expect(raw).not.toMatch(/mumbai/i);
  });

  test("keeps SIP, Kamailio and Asterisk out of headline, role and group titles", () => {
    const p = profileSchema.parse(data);
    const prominent = [
      p.role,
      p.hero.headline,
      p.hero.sentence,
      ...p.work.flatMap((job) => [job.title, job.summary, ...job.groups.map((g) => g.title)]),
    ].join(" | ");
    expect(prominent).not.toMatch(/\b(SIP|Kamailio|Asterisk)\b/i);
  });

  test("location is Hyderabad, open to Bengaluru and the UAE", () => {
    const p = profileSchema.parse(data);
    expect(p.contact.location.base).toBe("Hyderabad");
    expect(p.contact.location.openTo).toEqual(["Bengaluru", "the UAE"]);
  });
});
