import { expect, test } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

const approved: Record<string, string> = {
  "--color-paper": "#F3EADB",
  "--color-paper-2": "#EADFCB",
  "--color-ink": "#2D493B",
  "--color-ink-deep": "#1F3329",
  "--color-muted": "#506358",
  "--color-accent": "#FF7F50",
  "--color-focus": "#A3401C",
};

test("tokens.css declares the approved palette", () => {
  for (const [token, hex] of Object.entries(approved)) {
    const m = css.match(new RegExp(`${token}\\s*:\\s*([^;]+);`));
    expect(m?.[1].trim().toUpperCase(), token).toBe(hex);
  }
});

test("font tokens point at the self-hosted families", () => {
  expect(css).toMatch(/--font-display:\s*"Geist"/);
  expect(css).toMatch(/--font-body:\s*"Geist"/);
  expect(css).toMatch(/--font-mono:\s*"Geist Mono"/);
});
