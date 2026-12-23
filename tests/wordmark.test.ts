import { describe, expect, test } from "vitest";
import { readMetrics, guideOffsets, pxToUnits, advanceEm } from "../src/lib/wordmark";

describe("wordmark metrics", () => {
  const m = readMetrics();

  test("reads Hedvig Letters Serif's real metrics from the woff2 file", () => {
    expect(m).toEqual({ upm: 1000, lineAscent: 1020, lineDescent: 320, ascender: 800, capHeight: 700, xHeight: 520, descender: -247 });
  });

  test("places guides in em from the top of a line-height 1 box", () => {
    const g = guideOffsets(m);
    expect(g.baseline).toBeCloseTo(0.85, 3);
    expect(g.capHeight).toBeCloseTo(0.15, 3);
    expect(g.xHeight).toBeCloseTo(0.33, 3);
    expect(g.ascender).toBeCloseTo(0.05, 3);
    expect(g.descender).toBeCloseTo(1.097, 3);
  });

  test("converts a measured width in px to font units", () => {
    expect(pxToUnits(61.6, 100, 1000)).toBe(616);
  });

  test("advance of the name comes from the font, with tracking applied", () => {
    expect(advanceEm("Anurudh Puthalath", -0.022)).toBeCloseTo(8.918 - 17 * 0.022, 3);
  });
});
