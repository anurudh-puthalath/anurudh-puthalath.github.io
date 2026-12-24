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
// The name in its real o200k_base tokens, as on the page (see src/lib/tokenizer.ts).
const { Tiktoken } = await import("js-tiktoken/lite");
const enc = new Tiktoken((await import("js-tiktoken/ranks/o200k_base")).default);
const ids = enc.encode(profile.name);
const words = [];
for (const id of ids) { const t = enc.decode([id]); if (t.startsWith(" ") || !words.length) words.push([]); words.at(-1).push(t.trim()); }

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
@font-face { font-family: "Geist"; font-weight: 400; src: url(${font("@fontsource/geist/files/geist-latin-400-normal.woff2")}); }
@font-face { font-family: "Geist"; font-weight: 500; src: url(${font("@fontsource/geist/files/geist-latin-500-normal.woff2")}); }
@font-face { font-family: "Geist Mono"; font-weight: 400; src: url(${font("@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2")}); }
html, body { margin: 0; width: 1200px; height: 630px; }
body { box-sizing: border-box; padding: 80px; background: var(--color-paper); color: var(--color-ink); font-family: var(--font-body); }
.wm { font: 500 124px/1 var(--font-display); letter-spacing: -0.035em; }
.wm div + div { margin-top: 10px; }
.wm span { display: inline-block; margin: 0 2px; padding: 2px 6px 6px; border-radius: 12px; background: var(--color-paper-2); }
.read { margin-top: 28px; color: var(--color-muted); font: 400 24px/1 var(--font-mono); }
.claim { margin-top: 40px; max-width: 30ch; font: 400 40px/1.2 var(--font-display); letter-spacing: -0.015em; }
.url { position: absolute; right: 80px; bottom: 72px; color: var(--color-muted); font: 400 22px/1 var(--font-mono); }
</style></head><body>
<div class="wm">${words.map((w) => `<div>${w.map((t) => `<span>${t}</span>`).join("")}</div>`).join("")}</div>
<div class="read">${ids.length} tokens in o200k_base</div>
<p class="claim">${profile.hero.sentence}</p>
<div class="url">anurudh-puthalath.github.io</div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "og-"));
writeFileSync(join(dir, "og.html"), html);
execFileSync("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
  "--window-size=1200,630", "--virtual-time-budget=2000", `--screenshot=${join(root, "public/og.png")}`, `file://${join(dir, "og.html")}`], { stdio: "ignore" });
console.log("wrote public/og.png");
