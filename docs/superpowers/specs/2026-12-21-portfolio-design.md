# Portfolio website: requirements, design and action plan

Dec 21, 2026 · @Anurudh

## Summary

A one-page site at **anurudh-puthalath.github.io** that gets SDE and backend recruiters to email Anurudh or download his resume, read on a phone in under 30 seconds.

- **Who it is for:** SDE and backend recruiters and hiring managers in India and the UAE. Most open the link from the resume or LinkedIn, on a phone.
- **Why:** to back the move from “Flutter developer” to “software engineer” with the systems work: Python, AWS, Terraform and CI/CD, with the Flutter app as one part of it.
- **Built with:** Astro (static HTML), hosted free on GitHub Pages, built and tested by Claude in the cloud workspace.

**Success looks like:**

1. On a 360 px phone screen, the first screen shows role, stack and both actions (email, resume).
2. Every job and project detail is one tap away, never hidden behind an effect.
3. Lighthouse mobile scores 95 or more on Performance, Accessibility, Best Practices and SEO.
4. Changing the angle later (for example to an AI-lead role) means editing one content file, not the code.

## Requirements

The site is one static page, light theme only, with everything a recruiter needs reachable in one tap.

**Must have**

- Hero: name, role, one sentence, and two actions: *Email me* (mailto link) and *Resume* (PDF download).
- Work: Runo and Mangoo as rows that open into their detail bullets.
- Projects: SmartPass, linked to its public repos.
- Skills: grouped lists, backend and cloud first.
- Education: NIT Puducherry, B.Tech, 2019 to 2023, plus Smart India Hackathon 2022, national finalist. The degree never says “Civil”.
- Contact at the close: email, LinkedIn, GitHub; based in Hyderabad, open to Bengaluru and the UAE.
- Link previews and search: page title, description, Open Graph image (1200 x 630), structured data for a Person, sitemap and robots file.

**Quality bar**

- Mobile first, from a 360 px screen up to 1920 px.
- Accessibility to WCAG 2.2 AA: text contrast, full keyboard use, visible focus, reduced-motion support.
- Content readable with JavaScript off and animations off.
- No cookies, no trackers.

**Constraints**

- Astro, static output, deployed to GitHub Pages from the repo anurudh-puthalath.github.io.
- Everything installs from npm (this workspace cannot reach Google Fonts), so fonts are self-hosted.
- Nothing about Runo beyond what the resume already says: no architecture diagrams, no internal topology, no vendor quote.
- Phone number stays off the page; it is only inside the resume PDF.

**Not in this version:** blog, dark mode, contact form, extra pages, analytics, Flutter.

**Failure even if it works:**

- It looks like a template or AI output: purple gradients, glows, emoji icons, glossy blobs.
- It is effect-first like uixmat.dev, where the visuals bury the details.
- It shows a blank screen on a phone while something loads.
- It leads with VoIP or SIP and keeps attracting VoIP-engineer calls.
- It shows any number that is not on the resume.

## Content map

Seven parts, top to bottom. All text comes from the resume, kept in one content file. Rows stay closed by default, so a screen shows about 450 words at most.

| Section | What it shows | Source |
| --- | --- | --- |
| Nav | Name on the left; Work, Projects, Resume, Email on the right | Resume |
| Hero | Name set large; headline; one sentence; *Email me* and *Resume* | Draft copy below |
| Work | Runo, SDE-1, Hyderabad, Aug 2023 to present. Mangoo, Flutter Developer Intern, Sep 2021 to Sep 2022. Each row opens into its bullets. | Resume |
| Projects | SmartPass: QR check-in app and admin app built for campus-wide use at NIT Puducherry, agreed with the dean, never launched. Flutter and Firebase (phone OTP and Google sign-in, Realtime Database, Crashlytics). Links to both repos. | checkin\_app and checkin\_admin repos; you |
| Skills | Backend and cloud, Languages, Real-time communication, Mobile, Tools | Resume, reordered |
| Education | NIT Puducherry, B.Tech, 2019 to 2023; Smart India Hackathon 2022, national finalist | Resume; you |
| Close | Drawing title block: name, role, based in Hyderabad and open to Bengaluru and the UAE, email, LinkedIn, GitHub, resume, last-updated date | Resume; you |

**Hero copy (draft, yours to change)**

- Headline: *I build the systems apps run on.*
- Sentence: *Python, AWS and Terraform at Runo, plus the Flutter app on top.*

**How the Runo row reads.** Bullets are reordered to lead with infrastructure and automation, under the group name “Platform and infrastructure” instead of “Calling platform”:

1. Terraform and Bitbucket Pipelines for the stack; capacity changes with one pipeline variable; deploys over AWS SSM.
2. One-click Elastic IP rotation after tracing call failures to carrier IP blocking.
3. Python provisioning REST APIs on AWS Lambda.
4. Python WebSocket bridge into LiveKit for an AI voice agent; one client made 50% more calls.
5. Sole engineer on the self-hosted calling platform that replaced a paid vendor; about 300 calls a day across 10 companies.
6. App: first architecture and lint rules; crash-free sessions 82.6% to 98.7%; APK about 10% smaller; Razorpay and role-based access flows.

Kamailio, Asterisk and SIP stay in the skills list, not in any heading.

**Stays off the site:** phone number, Runo architecture, the vendor quote, private repos, salary, the AI-lead offer.

## Design direction

The page looks like an engineering drawing caught mid-build: cream paper, a faint dot grid, thin coral guide lines and dimension marks, corner crop marks on cards. It says “measured and engineered” without a word of it, and the content stays plain text on paper.

**Hallmark picks**

- **Theme:** Studio (dealt 3 of 3), recoloured with your palette. Your colours override the theme’s cool grey paper.
- **Shape:** Index-First: the work list is the page. Swapped from the dealt *Letter*, which is one long bio paragraph, the uixmat.dev problem.
- **Hero:** Banner, 50 to 60% of the screen, so the Work list starts above the fold.
- **Nav:** one line, name on the left, links on the right. Swapped from a large centred masthead, because the hero already sets the name large.
- **Footer:** a drawing title block (the box in the corner of an engineering sheet). Swapped from sitemap columns: one page has no sitemap.
- **Signature:** your name set large, with coral guides drawing in at its cap height, x-height and baseline, and small readouts beside them. On desktop, pointing at a letter shows its width as a dimension line.
- **Material:** real: resume facts and numbers, the SmartPass repos. Pictures: none (no photo, by choice); two Hairline line figures instead. Absent: logos, testimonials, any number not on the resume.

**Rough layout**

```text
Desktop, 1280 wide                       Phone, 360 wide
+--------------------------------------+   +------------------+
| Anurudh Puthalath   Work Projects    |   | Anurudh   Email  |
|                     Resume [Email]   |   |------------------|
|--------------------------------------|   |  Anurudh         |
|  . . . . . . . . . . . . . . . . . . |   |  Puthalath       |
|  A n u r u d h  P u t h a l a t h    |   |  ---- guides --- |
|  ---- cap / x-height / baseline ---- |   |  I build the     |
|  I build the systems apps run on.    |   |  systems apps    |
|  Python, AWS and Terraform...        |   |  run on.         |
|  [Email me]  [Resume]                |   |  [Email me]      |
|--------------------------------------|   |  [Resume]        |
| Work                                 |   |------------------|
|  Runo, SDE-1      2023 - now     +   |   | Work             |
|  Mangoo, intern   2021 - 2022    +   |   |  Runo        +   |
| Projects   [Hairline figure]         |   |  Mangoo      +   |
| Skills (band)                        |   | Projects ...     |
| +-------- title block -------------+ |   | title block      |
+--------------------------------------+   +------------------+
```

## Colour scheme and typography

The palette is yours (forest green, cream, coral), with two darker helpers so every text colour passes WCAG AA. Coral is never used for text: on cream it measures 2.1:1, below even the 3:1 for large headings.

| Token | Hex | Used for | Contrast on cream / on band |
| --- | --- | --- | --- |
| paper | #F3EADB | Page background | n/a |
| paper-2 | #EADFCB | The one band (Skills) | n/a |
| ink | #2D493B | Headings, body text, borders | 8.27 / 7.48 |
| ink-deep | #1F3329 | Label on coral buttons | 5.37 on coral |
| muted | #506358 | Dates, captions, readouts | 5.39 / 4.87 |
| coral | #FF7F50 | Guide lines, dimension marks, primary button fill | Lines only, never text |
| coral-ink | #A3401C | Focus ring, link underline on hover | 5.32 / 4.81 |
| rule | ink at 25% | Hairline rules between rows | n/a |
| dot | ink at 18% | Dot grid in hero and footer only | n/a |

AA needs 4.5:1 for normal text; every text pairing above clears it.

**Typography**

- **Display:** Hedvig Letters Serif, weight 400. Name, section headings, item titles. Never body text.
- **Body and labels:** Geist, 400 and 500. Body 17 px on phones, 18 px on desktop, line height 1.55. Labels are one step smaller, in sentence case.
- **Not used:** monospace labels, tracked capitals, a second accent colour.
- **Loading:** both fonts self-hosted from npm (Fontsource), Latin subset, woff2, preloaded, with a matched fallback so text does not jump when the font arrives.
- **Sizes:** name scales from 56 px on a phone to 168 px on desktop; section headings 32 to 48 px.

## Motion and animation

Five moving parts, all in the drawing language, none in the way of reading. They use CSS and about 2 KB of plain JavaScript; GSAP is not needed.

| Where | What moves | Trigger | Phones |
| --- | --- | --- | --- |
| Hero | Coral guides draw along their length under the name, readouts fade in after | Page load, once, about 0.9 s | Same |
| Hero | A dimension line shows the width of the letter under the pointer | Pointer over the name | Off (no hover on touch) |
| Section headings | A short coral rule draws in under each heading | Scrolled into view, once | Same |
| Work rows | Detail fades and slides 8 px into place when a row opens | Tap or click | Same |
| Work and Projects | Two Hairline line figures that react to the pointer | Pointer or drag | Drag, plus a play button |

**Hairline figure candidates** (you pick at that milestone):

- **Capacity**, beside Work: a stack of server slabs. Dragging up adds slabs; the readout counts instances. Echoes “capacity changes with one pipeline variable”.
- **Gate**, beside SmartPass: a check-in turnstile whose arm swings open as the pointer approaches.

**Rules**

- Only transform and opacity animate; never width, height or position.
- Content is visible before any script runs; animation only adds to it.
- With reduced motion turned on, every guide shows fully drawn and still, and the figures rest in their default pose.
- Hairline figures are drawings, which Hallmark normally rules out; this is waived on the record because you asked for Hairline and the figures match the drawing-sheet style.

## Mobile and performance

The phone is the main screen, so it is designed first and every budget below is checked on a mobile profile.

**Layout**

- Built from 360 px up; breakpoints at 600, 960 and 1280 px; content capped at 1200 px and centred, with gutters growing on wide screens.
- At 360 x 740, the first screen shows name, headline, sentence and both buttons.
- No sideways scrolling at any width.
- Every tap target is 48 px or larger.
- No hamburger menu: on phones the nav keeps name, Email and Resume; Work and Projects are one short scroll away.
- Hover-only effects are off on touch screens; the Hairline figures respond to drag.

**Budgets**

| Item | Budget |
| --- | --- |
| HTML and CSS | under 60 KB compressed |
| JavaScript, figures included | under 30 KB compressed |
| Fonts | 3 woff2 files, under 120 KB in total |
| Images | Open Graph image and favicon only |
| Largest Contentful Paint | under 2.0 s on Lighthouse mobile |
| Layout shift (CLS) | under 0.05 |
| Lighthouse, all four scores | 95 or more |

**Test screens:** 360 x 740 and 390 x 844 (phones), 1280 x 800 and 1920 x 1080 (desktop), plus your own phone in Safari or Chrome.

## Tech architecture

Astro 7 builds plain HTML with no UI framework, so the page ships almost no JavaScript; all text lives in one checked content file.

```text
src/
  content/profile.json     all text: headline, jobs, projects, skills, links
  content.config.ts        schema: the build fails if a field is missing or misspelt
  components/              Nav, Hero, WorkIndex, Projects, Skills, TitleBlock (.astro)
  figures/                 the two Hairline figures (.js)
  styles/                  tokens.css, base.css (Hallmark), site.css
  pages/index.astro        the one page
public/
  resume.pdf, og.png, favicon.svg
.github/workflows/deploy.yml
docs/design.md             a copy of this doc
```

**How a change goes live**

1. Edit `profile.json` (or the code) and push to `main`.
2. GitHub Actions runs `astro check` and `astro build`.
3. The build is published to GitHub Pages at anurudh-puthalath.github.io, usually within two minutes.

**Setup needed once:** in the repo’s Settings, Pages, set Source to “GitHub Actions”. You click it; this workspace cannot change repo settings. If the workspace also cannot push the workflow file, the fallback is to build here and push the built site to a gh-pages branch for Pages to serve.

**Checks before each hand-off**

- `astro check` (types and schema) and a clean build.
- Hallmark’s lint with rendered screenshots at the four test sizes, using the workspace’s Chrome.
- Lighthouse mobile on the live URL.
- A look at the live page in a browser at phone and desktop sizes.

## Where each plugin is used

Hallmark leads the design, Hairline draws the two figures, Unslop does the last polish, and Astryx is left out because it fights the other three.

| Plugin | Role | When |
| --- | --- | --- |
| Hallmark | Design system: theme, colour tokens, layout rules, hero review, lint with screenshots | Hero, every section, every hand-off |
| Hairline (create) | The two interactive line figures | Motion milestone |
| Unslop | Final polish in its fixed order: spacing, colour, icons, copy, type, layout, details, motion | Last milestone |
| Superpowers | This doc, the build plan, test-first for the content schema, code review, verify before calling anything done | Throughout |
| Astryx | Not used | n/a |

**Why Astryx is out:** it is a React component library for app screens. Asked for this brief, it proposed a grouped data table as the page template. Using it would add React to a static page and set a second set of design tokens against Hallmark’s.

## Action plan

Five milestones, each one working session with Claude; your part is about 15 minutes of review per milestone.

*Diagram: Three approvals gate five milestones (build plan: 5 milestones, 3 approvals)*

Gate: you approve this doc\
M1 Skeleton live · Astro project, colour tokens, fonts, the content file from your resume, deploy pipeline · You: set Pages to GitHub Actions. Done when the plain page is live and the deploy is green.\
M2 Hero and signature · Your name with drawing-in guides, the nav and both actions; Hallmark's hero review · You: open it on your phone and approve the headline.\
Gate: you approve the hero; the rest builds on it\
M3 All sections · Work rows, Projects, Skills and the title block; link-preview tags, preview image, resume PDF · You: approve the SmartPass README drafts and the site version of your resume.\
M4 Motion and figures · Guide draw-ins, letter measuring and the two Hairline figures · You: pick the two figure concepts.\
M5 Polish and verify · Hallmark lint sweep, Unslop polish, accessibility checks, Lighthouse mobile on the live site · You: test on your phone. Done when all four Lighthouse scores are 95 or more.\
Gate: you say launch, then the link goes on your resume and LinkedIn

Nothing after M2 starts until you approve the hero, because every section reuses its type, colours and guides.

**Decisions (23 Dec 2026)**

- Resume button: a site version of your resume with no phone number and no SIP in the headline.
- Projects: SmartPass only for now.
- Degree: “B.Tech”, with “Engineering” where needed; never “Civil”.
- SmartPass repos get real READMEs. Claude drafts them in M3; you approve before they are pushed.
- Location: based in Hyderabad, open to Bengaluru and the UAE. Mumbai is left out.
- Smart India Hackathon 2022, national finalist: one line in the Education block.
- SmartPass is described as built for campus-wide use at NIT Puducherry, agreed with the dean, never launched.

## Approaches and calls made

Astro was picked over Flutter web because the site must open fast on phones and be readable by Google; you chose it on 21 Dec 2026.

| Approach | Trade-off | Outcome |
| --- | --- | --- |
| Astro | Instant on phones, readable by search engines, builds in this workspace with npm alone, works with every design plugin; you edit HTML and TypeScript, not Dart | Picked |
| Flutter web | Shows off Flutter; loads its engine before anything appears, needs two blocked sites allowed, no design plugin can work on it | Dropped |
| Next.js | Capable, but far more than a one-page site needs | Dropped |
| Plain HTML and JS | As fast as Astro, but content and code get tangled | Dropped |

**Calls I made (check these while reading)**

- Index-First page instead of the dealt Letter; nav as one line; footer as a drawing title block.
- Coral only for lines and the button fill; two darker helper colours added for text.
- Hero copy drafted (Content map).
- Runo bullets reordered to lead with infrastructure; group renamed “Platform and infrastructure”.
- Email, LinkedIn and GitHub on the page; phone only in the PDF.
- No GSAP; CSS and a little plain JavaScript.
- No analytics in this version.
- Work is committed straight to `main`, so the site is live from the first milestone at an address nobody has yet. Until you say launch, it carries a noindex tag so search engines skip it.
