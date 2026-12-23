import { expect, test } from "vitest";
import { readFileSync } from "node:fs";

const yml = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");

test("CI rebuilds the link-preview image from profile.json before testing", () => {
  const og = yml.indexOf("node scripts/make-og.mjs"), tests = yml.indexOf("npm test");
  expect(og).toBeGreaterThan(-1);
  expect(og).toBeLessThan(tests);
});
