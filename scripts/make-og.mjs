// Renders public/og.png (1200x630) from the site's own fonts and palette with the local Chrome.
// Run: node scripts/make-og.mjs   (needs google-chrome on PATH)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const profile = JSON.parse(readFileSync(join(root, "src/content/profile.json"), "utf8"));
const tokens = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
const font = (p) => `file://${join(root, "node_modules", p)}`;
// Guide positions in em for a line-height 1 box, from the face's metrics (see src/lib/wordmark.ts).
const g = { asc: 0.05, cap: 0.15, x: 0.33, base: 0.85 };

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
@font-face { font-family: "Hedvig Letters Serif"; src: url(${font("@fontsource/hedvig-letters-serif/files/hedvig-letters-serif-latin-400-normal.woff2")}); }
@font-face { font-family: "Geist"; font-weight: 500; src: url(${font("@fontsource/geist/files/geist-latin-500-normal.woff2")}); }
html, body { margin: 0; width: 1200px; height: 630px; }
body { box-sizing: border-box; padding: 72px 80px; background: var(--color-paper); color: var(--color-ink); font-family: var(--font-body);
  background-image: radial-gradient(circle at 1px 1px, var(--color-dot) 1px, transparent 1.4px); background-size: 24px 24px; }
.cap { display: flex; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid var(--color-ink); color: var(--color-muted); font: 500 18px/1 var(--font-body); }
.wm { position: relative; margin-top: 76px; font: 400 116px/1 var(--font-display); letter-spacing: -0.022em; white-space: nowrap; }
.wm i { position: absolute; left: 0; right: -80px; border-top: 2px solid var(--color-accent); }
.claim { margin-top: 64px; max-width: 30ch; font: 400 44px/1.12 var(--font-display); letter-spacing: -0.022em; }
.url { position: absolute; left: 80px; bottom: 56px; color: var(--color-muted); font: 500 20px/1 var(--font-body); }
</style></head><body>
<div class="cap"><span>Hedvig Letters Serif, units of 1000</span><span>${profile.role}</span></div>
<div class="wm">${profile.name}${Object.values(g).map((y) => `<i style="top:${y}em"></i>`).join("")}</div>
<p class="claim">${profile.hero.sentence}</p>
<div class="url">anurudh-puthalath.github.io</div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "og-"));
writeFileSync(join(dir, "og.html"), html);
execFileSync("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
  "--window-size=1200,630", "--virtual-time-budget=2000", `--screenshot=${join(root, "public/og.png")}`, `file://${join(dir, "og.html")}`], { stdio: "ignore" });
console.log("wrote public/og.png");
