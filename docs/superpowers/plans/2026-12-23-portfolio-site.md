# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A one-page static portfolio at https://anurudh-puthalath.github.io that gets SDE and backend recruiters to email Anurudh or download his resume.

**Architecture:** Astro builds plain HTML with no UI framework. Every visible word lives in `src/content/profile.json`, validated by a zod schema at build time, so a bad edit fails the build instead of rendering blank. Styling is Hallmark's token system (Studio theme, recoloured to the user's palette); GitHub Actions tests, builds and publishes to Pages on every push to `main`.

**Tech Stack:** Astro 7.5.x, TypeScript, zod (via `astro/zod`), Vitest, Fontsource (Hedvig Letters Serif, Geist), GitHub Actions (`actions/upload-pages-artifact`, `actions/deploy-pages`).

**Spec:** `docs/superpowers/specs/2026-12-21-portfolio-design.md` (copy of the approved Claude Doc).

**Scope of this plan:** M1 (skeleton live) in full, M2 (hero) at task level. M3 to M5 are outlined; they are detailed after the hero gate, because they reuse the hero's type, colour and guides.

## Global Constraints

- Static output; `site: "https://anurudh-puthalath.github.io"`, no `base`.
- Light theme only. Tokens: paper `#F3EADB`, paper-2 `#EADFCB`, ink `#2D493B`, ink-deep `#1F3329`, muted `#506358`, coral `#FF7F50` (lines and button fill only, never text), coral-ink `#A3401C`.
- Fonts: Hedvig Letters Serif 400 (display only), Geist 400 and 500 (body, labels). Self-hosted, Latin subset, woff2.
- Never on the page: a phone number, the word "Civil", "Mumbai", Runo architecture, the vendor quote, private repos.
- "SIP", "Kamailio", "Asterisk" appear only in the skills list, never in the headline, a heading or a group title.
- Location copy: based in Hyderabad, open to Bengaluru and the UAE.
- `<meta name="robots" content="noindex">` until the user says launch.
- Hallmark floor: colours and fonts only through `:root` tokens; no `transition: all`; never animate width, height, top or left; `overflow-x: clip` on html and body; `:focus-visible` on every control; reduced-motion fallback; content visible with scripting off.
- Budgets: JavaScript under 30 KB compressed; fonts under 120 KB; Lighthouse mobile 95+ on all four scores (checked in M5).

## Review Focus

1. A content edit drops or misspells a required field → the build fails with the field's path; it never renders an empty section. (Task 2 test: `rejects a profile missing hero.headline`.)
2. A content edit brings back a forbidden string (phone digits, "Civil", "Mumbai", "SIP" in a heading) → a test fails. (Task 2 content-guard tests.)
3. A visitor with JavaScript off → every job, project and skill is in the HTML. (Task 4 test: details rows and text present in `dist/index.html`.)
4. The long surname "Puthalath" at display size on a 320 px screen → no sideways scroll. (M2 render check at 320, 360, 390.)
5. The deploy runs before Pages is enabled → the run fails clearly and passes on re-run once enabled; nothing half-publishes. (Task 5 verification.)

---

## M1: Skeleton live

### Task 1: Project scaffold

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `vitest.config.ts`, `src/pages/index.astro` (placeholder `<h1>`)

**Interfaces:**
- Produces: scripts `dev`, `build` (`astro build`), `check` (`astro check`), `test` (`astro build && vitest run`).

- [ ] **Step 1:** Write the files. `astro.config.mjs` sets `site` from Global Constraints and `output: "static"`. `tsconfig.json` extends `astro/tsconfigs/strict`. `.gitignore` covers `node_modules`, `dist`, `.astro`.
- [ ] **Step 2:** `npm install astro@^7.5.2 @astrojs/check typescript vitest` and the two Fontsource packages.
- [ ] **Step 3:** Run `npm run build`. Expected: `dist/index.html` exists, exit 0.
- [ ] **Step 4:** Commit `scaffold astro project`.

### Task 2: Content schema and profile (test first)

**Files:**
- Create: `src/content/schema.ts`, `src/content/profile.json`, `src/content/profile.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces: `profileSchema` (zod object) and `type Profile = z.infer<typeof profileSchema>` from `schema.ts`; `profile: Profile` (parsed at import, throws on invalid) from `profile.ts`.
- Shape: `name`, `role`, `hero { headline, sentence }`, `contact { email, linkedin, github, resume, location { base, openTo[] } }`, `work: Job[]`, `projects: Project[]`, `skills: { title, items[] }[]`, `education { school, degree, years, notes[] }`, `meta { title, description }`. `Job { company, title, place, start, end (string or null), summary, groups: { title, bullets[] }[] }`. `Project { name, summary, stack[], links: { label, url }[] }`. All strings non-empty; arrays non-empty except `notes`.

- [ ] **Step 1: Write the failing tests** in `tests/content.test.ts`:
  - `profile.json parses against profileSchema`
  - `rejects a profile missing hero.headline` (expects a ZodError whose issue path is `["hero","headline"]`)
  - `contains no phone number` (no match for `/\+?\d[\d\s-]{8,}\d/` in the JSON text)
  - `never says Civil or Mumbai` (case-insensitive)
  - `keeps SIP, Kamailio and Asterisk out of headline, role and group titles`
  - `location is Hyderabad, open to Bengaluru and the UAE`
- [ ] **Step 2:** Run `npx vitest run tests/content.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3:** Write `schema.ts`, then `profile.json` from the resume and the spec's Content map and Decisions (Runo groups reordered: "Platform and infrastructure" first, app work second; SmartPass copy as decided; SIH line in `education.notes`).
- [ ] **Step 4:** Run the tests. Expected: PASS, 6 tests.
- [ ] **Step 5:** Commit `add content schema and profile`.

### Task 3: Tokens, base styles and fonts

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css` (from `theme.mjs scaffold studio`), `src/styles/site.css`
- Test: `tests/tokens.test.ts`

**Interfaces:**
- Produces: CSS custom properties `--color-paper`, `--color-paper-2`, `--color-ink`, `--color-ink-deep`, `--color-muted`, `--color-accent` (coral), `--color-focus` (coral-ink), `--color-rule`, `--color-dot`, `--font-display`, `--font-body`, plus Hallmark's shared scale.

- [ ] **Step 1: Write the failing test** `tokens.css declares the approved palette`: each Global Constraints hex appears as the value of its token.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Run Hallmark's scaffold into `src/styles`, then replace the Studio palette with the approved one and point the font tokens at the Fontsource families. `site.css` starts with the Hallmark stamp lines.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `add design tokens and fonts`.

### Task 4: Plain page with all content

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/{Nav,Hero,WorkIndex,Projects,Skills,Education,TitleBlock}.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/page.test.ts` (reads `dist/index.html`)

**Interfaces:**
- Consumes: `profile` (Task 2), tokens (Task 3).
- Produces: section ids `work`, `projects`, `skills`, `education`, `contact` (nav anchors); one `<details>` per job.

- [ ] **Step 1: Write the failing tests:**
  - `page is English and noindexed` (`<html lang="en">`, robots noindex)
  - `shows name, both employers and the mailto link`
  - `renders one details row per job` (count equals `profile.work.length`)
  - `has no phone number in the HTML`
  - `has title, description, canonical and og:title`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Build the layout and components as semantic HTML with the tokens applied; no motion yet.
- [ ] **Step 4:** Run `npm test` and `npm run check`. Expected: all PASS, 0 errors.
- [ ] **Step 5:** Commit `render all content as a plain page`.

### Task 5: Deploy to GitHub Pages

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1:** Workflow on push to `main` and manual dispatch; permissions `contents: read`, `pages: write`, `id-token: write`; concurrency group `pages`. Job `build`: checkout, setup-node 22 with npm cache, `npm ci`, `npm test`, upload `dist` with `actions/upload-pages-artifact`. Job `deploy`: `actions/deploy-pages`, environment `github-pages`.
- [ ] **Step 2:** Commit `deploy to github pages` and push `main`.
- [ ] **Step 3:** Verify: `gh run list` shows the run green (or failing only at deploy because Pages is off; then re-run after the user enables it). The live URL returns the page. If the workflow file cannot be pushed, fall back to pushing `dist` to a `gh-pages` branch.

## M2: Hero and signature (detailed at its start)

Follows Hallmark Steps 4 to 7 with the Picks block in the spec.

- Task 6: Nav and hero. The name set in Hedvig with guides at the font's real ascender, cap height, x-height and baseline, read from the woff2 file's metrics, never guessed. Headline and sentence from `profile.hero`. Actions: Email me (primary, coral fill, ink-deep label), Resume.
- Task 7: Hero checks. `sloplint --render --stage hero` at 320, 360, 390, 1280 and 1920 widths; Hallmark hero review in fresh context; deploy; user approves on a phone (gate).

## M3: Sections, search and resume (detailed 23 Dec, after the hero gate)

### Task 8: Sections as an index that opens
- Test: closed rows keep their detail out of layout (built CSS has `.row:not([open]) .row__body{display:none}`); page tests stay green.
- Work rows: Hedvig company at item size, role and place, dates right, a drawn plus that turns 45 degrees on open; the open body shows the summary and the groups in two columns from 60rem.
- Projects: SmartPass on a crop-marked sheet. Skills: paper-2 band, groups as comma lists in a grid. Education as one row. Title block adds "Sheet 1 of 1".
- Verify: `sloplint --render` on the full page, 0 FAIL; screenshots at 375 and 1440.

### Task 9: Link previews and search
- Tests: og:image is an absolute PNG URL; Person structured data names the profiles; robots.txt and sitemap.xml are built.
- OG image rendered once from an HTML card in the site's fonts and tokens with the workspace's Chrome, saved as `public/og.png`. Robots allows crawling; the page keeps noindex until launch.

### Task 10: Site version of the resume
- Test: resume.pdf has no phone number and no SIP in its headline (pdftotext).
- The uploaded resume's content, unchanged except: phone removed, headline drops "SIP". Built from HTML with Chrome's print to PDF into `public/resume.pdf`; the Resume buttons then appear by themselves.

### Task 11: SmartPass READMEs (draft only)
- Drafts for `checkin_app` and `checkin_admin` in `docs/readmes/`; pushed to those repos only after the owner approves.

## M4 to M5 (outline)

- M4: Guide draw-ins, letter measuring, two Hairline figures (user picks concepts).
- M5: Hallmark sweep, Unslop pass, accessibility checks, Lighthouse mobile on the live URL, user's phone test, launch gate (remove noindex).
