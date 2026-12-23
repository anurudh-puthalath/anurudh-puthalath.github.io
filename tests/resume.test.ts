import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { neverWords, phoneNumbers } from "./guard";

const pdf = new URL("../public/resume.pdf", import.meta.url).pathname;
const text = existsSync(pdf) ? execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" }) : "";
const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

describe("site resume", () => {
  test("exists and fits on one page", () => {
    expect(existsSync(pdf)).toBe(true);
    expect(text.split("\f").filter((p) => p.trim()).length).toBe(1);
  });

  test("has no phone number", () => {
    expect(phoneNumbers(text)).toEqual([]);
  });

  test("names no blocked word", () => {
    expect(neverWords(text)).toEqual([]);
  });

  test("keeps SIP out of its headline", () => {
    expect(lines[1]).toMatch(/^SOFTWARE ENGINEER/);
    expect(lines[1]).not.toMatch(/\bSIP\b/);
  });

  test("keeps the resume's facts", () => {
    for (const fact of ["ANURUDH MANOSH PUTHALATH", "anurudhmanosh123@gmail.com", "82.6% to 98.7%", "500+ licenses", "50,000+ items", "CGPA 7.78/10"]) {
      expect(text).toContain(fact);
    }
  });
});
