# Portfolio redesign

Report, 3 December 2026. Updated the same day with your photo, screenshots for the other projects, and the TODOs that could be filled without numbers only you have: see "Content round" below. Updated on 4 December with measured results for Stockz and ShopWise, then with the Stockz sentiment copy, ShopWise's new database, your CVs and your experience outcomes: see "Measurement round". Branch `refonte` was merged into `main` on 4 December: this is now the site in production. A review round followed on `refonte`, not merged yet: see "Review round". On 9 December, a design pass: two mockups of the home page, in which every project's figure is drawn from its own data, in [`design-pass/`](design-pass/README.md). You picked a mix of the two, and it's built on branch `passe-design`, not merged yet: see "Design pass".

The old site was a client-rendered React app: eight WebGL canvases and 4 MB of 3D models on the home page, an empty HTML shell for search engines, five placeholder projects. The new one is a set of static pages in French and English, generated from the content in `src/content/`, with one canvas that draws real data: Milan's 10,000 telecom zones and the days your anomaly detector flagged.

## Before and after

Lighthouse 13.6 with its default throttling, in headless Chrome, as in Phase 0. Before: the live site. After: the production build (`VERCEL_ENV=production npm run build`) served locally with gzip, because `refonte` was not in production yet and preview deployments sit behind Vercel's login. Medians of three runs per page and form factor (78 runs in all). After the content round, the two home pages, which gained the photo and the screenshots, were measured again (12 runs), and their rows come from that run.

| | Before: live site | After: home page, `/en/` | After: worst of the 13 pages |
|---|---|---|---|
| Lighthouse mobile: performance / accessibility / best practices / SEO | 35 / 92 / 100 / 91 | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 63 ¹ |
| Lighthouse desktop | 47 / 92 / 100 / 91 | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 63 ¹ |
| Largest contentful paint, mobile | 25.6 s | 0.8 s | 0.9 s |
| Cumulative layout shift, mobile | 0.005 | 0.000 | 0.000 |
| Total blocking time, mobile | 10,310 ms | 63 ms | 85 ms |
| First load, mobile | 5,144 KB, 60 requests | 349 KB, 16 requests | 349 KB, 16 requests |
| JavaScript, gzip | 414 KB in one bundle | 47 KB at load (React, the page entry, the header); 58 KB once every island has loaded | |
| WebGL canvases | 8 on the home page | 1 on the home page, none elsewhere | |
| 3D assets | 9.3 MB of models, 4,090 KB of them loaded by the home page | none: the map's data is a 15 KB binary file | |
| Project images | PNG and JPG, 92 to 149 KB each | AVIF 3 to 58 KB, WebP 3 to 66 KB, two widths each, for the case studies and the other projects | |
| Fig. 1 still image | none (the 3D scene was the hero) | AVIF 21 to 90 KB, WebP 25 to 100 KB, 640 to 1720 px wide | |
| Fonts | Mona Sans and Orbitron through the Google Fonts CSS API, render-blocking | Archivo 88 KB, IBM Plex Sans 45 KB, IBM Plex Mono 14 KB: self-hosted latin subsets, the first two preloaded | |
| `public/` folder | 12.5 MB | 2.2 MB | |
| axe, WCAG 2.2 A and AA | 3 kinds of violation | 0, on 13 pages × 5 widths and in every opened state | |
| `<h1>` on the home page | 6 | 1 | |
| Build warnings | 5 | 0 | |

¹ The SEO score of 63 is the 404 page's, and it fails a single audit: the page is marked `noindex`, on purpose. Every other page scores 100 in all four categories.

Against the brief's targets: performance, accessibility, best practices and SEO at 100 on mobile (target 95) and on desktop (target 98), apart from that 404 score. Largest contentful paint 0.8 to 0.9 s on mobile (target under 2.0 s), layout shift 0.000 (under 0.05), blocking time 85 ms at most (under 200 ms), 47 KB of JavaScript at load (200 KB allowed), and 349 KB for the heaviest first load, either home page (1.5 MB allowed).

**On the live site, 4 December.** After the merge, Lighthouse ran on both home pages of ronic-portfolio3-d.vercel.app, three times per form factor. Each live run came right before or after a run on the local production build, so both saw the same machine.

| Page | Mobile: perf / a11y / BP / SEO | LCP | TBT | Transfer | Desktop: perf / a11y / BP / SEO | LCP | TBT |
|---|---|---|---|---|---|---|---|
| `/`, live | 99 / 100 / 100 / 100 | 0.9 s | 115 ms | 313 KB | 100 / 100 / 100 / 100 | 0.5 s | 0 ms |
| `/`, local build | 100 / 100 / 100 / 100 | 0.8 s | 51 ms | 312 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms |
| `/en/`, live | 100 / 100 / 100 / 100 | 0.9 s | 9 ms | 346 KB | 100 / 100 / 100 / 100 | 0.5 s | 0 ms |
| `/en/`, local build | 100 / 100 / 100 / 100 | 0.8 s | 51 ms | 345 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms |

Blocking time varies by about 100 ms from one run to the next (6, 115 and 122 ms for `/` live), so the live site and the local build score the same. A first round, run while the laptop was on battery, gave 80 to 85 on mobile and 85 for `/en/` on desktop: Lighthouse's CPU benchmark was about 1,100 then, against about 2,800 plugged in, and blocking time grows on a slower processor. The French home page now loads 313 KB, not the 349 KB above: in French the job-market screenshot, which loads lazily, sits about 120 px lower, past the distance at which Chrome fetches it during the first load.

Medians for every page:

| Page | Mobile: perf / a11y / BP / SEO | LCP | TBT | CLS | Transfer | Desktop: perf / a11y / BP / SEO | LCP | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 / 100 / 100 / 100 | 0.8 s | 58 ms | 0.000 | 349 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms |
| `/en/` | 100 / 100 / 100 / 100 | 0.8 s | 63 ms | 0.000 | 349 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms |
| `/work/toit-et-trajet/` | 100 / 100 / 100 / 100 | 0.8 s | 36 ms | 0.000 | 218 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/en/work/toit-et-trajet/` | 100 / 100 / 100 / 100 | 0.8 s | 85 ms | 0.000 | 217 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/work/milan-telecom-anomalies/` | 100 / 100 / 100 / 100 | 0.8 s | 62 ms | 0.000 | 216 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/en/work/milan-telecom-anomalies/` | 100 / 100 / 100 / 100 | 0.8 s | 7 ms | 0.000 | 215 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/work/data-job-market/` | 100 / 100 / 100 / 100 | 0.8 s | 0 ms | 0.000 | 214 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/en/work/data-job-market/` | 100 / 100 / 100 / 100 | 0.8 s | 0 ms | 0.000 | 214 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/work/stockz/` | 100 / 100 / 100 / 100 | 0.8 s | 0 ms | 0.000 | 214 KB | 100 / 100 / 100 / 100 | 0.3 s | 0 ms |
| `/en/work/stockz/` | 100 / 100 / 100 / 100 | 0.8 s | 11 ms | 0.000 | 214 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/work/shopwise/` | 100 / 100 / 100 / 100 | 0.8 s | 14 ms | 0.000 | 214 KB | 100 / 100 / 100 / 100 | 0.4 s | 0 ms |
| `/en/work/shopwise/` | 100 / 100 / 100 / 100 | 0.8 s | 40 ms | 0.000 | 213 KB | 100 / 100 / 100 / 100 | 0.3 s | 0 ms |
| `/404.html` | 100 / 100 / 100 / 63 | 0.9 s | 0 ms | 0.000 | 211 KB | 100 / 100 / 100 / 63 | 0.3 s | 0 ms |

The 404 page is measured at `/404.html`, because Lighthouse refuses a page that answers 404. One earlier batch ran while something else loaded the machine: Lighthouse's CPU benchmark fell from about 2,000 to about 200 and blocking times rose eightfold, so it was thrown away. Over the runs above the benchmark ranged 2028–2974.

## What changed, by phase

**Phase 0, audit.** Measured the live site, and read the code and every project repository (notes below).

**Phase 1, art direction.** Three mockups in `directions/`. You chose A, Signal, with ten changes at checkpoint 1.

**Phase 2, structure and copy.** The information architecture and all the copy in both languages, in `src/content/`. Your checkpoint 2 answers are in it.

**Phase 3, build.**

- *Rendering.* Every page is HTML generated at build time: `vite build` for the browser, a second Vite build of `src/entry-server.jsx` for Node, then `scripts/prerender.mjs`, which writes each route to `dist/`. Five islands hydrate in the browser: the header menus, Fig. 1, the copy-email button, the contact form and the path shown on the 404 page. All but the header wait until they near the screen. The rest is HTML and CSS, so the site reads without JavaScript.
- *Design tokens.* One stylesheet, `src/styles/site.css`, built on custom properties: the Phase 2 daylight colours (contrast computed), a type scale from −2 to 7, spacing, text measure, tap sizes (44 and 48 px), radius, layers and durations.
- *Components.* `Button` (primary, secondary, ghost; a link or a button), `A` (external links say they open a new tab), `Tags`, `ProjectCard`, `Section`, the case study page, `TimelineItem`, `Field` (label, hint, error, `aria-invalid`, `aria-describedby`), plus the lineage diagram (SVG, a list of steps on phones, a text version), the Fig. 1 timeline and its data table.
- *Responsive.* From 320 px, the WCAG reflow width (the brief asked for 360). Tap targets are 44 px or more.
- *Motion.* 150, 200 and 300 ms, on hover, press and menus only. With `prefers-reduced-motion`, every transition drops to zero and the replay button goes. No custom cursor, nothing on scroll.
- *Fig. 1.* The only canvas on the site. A still image of the same render, in the HTML as AVIF or WebP, shows first, so the map can never hold up the largest paint. The renderer and its 15 KB of data load once the figure is in view and the browser is idle. With reduced motion, Save-Data or 2 GB of memory or less, they wait for a first interaction. Where the browser can hand the canvas to a worker (`transferControlToOffscreen`), the map draws there: one WebGL2 instanced draw call, a 2D canvas fallback, a pixel ratio of 1.5 at most. The replay stops when the figure leaves the screen, when the tab is hidden, or when reduced motion is switched on.
- *Images.* AVIF and WebP in `<picture>`, with `srcset`, `sizes`, `width` and `height`. All are lazy-loaded except the Fig. 1 still.
- *Code splitting.* React and the page entry load first. Each island, the map client, the worker and the map data are separate files, fetched when needed.
- *Form.* See "How the contact form sends" below.

**Phase 4, SEO, sharing and robustness.**

- *Pre-rendering, and why.* The pages change only when you edit the content, so HTML generated at build time is the simplest fit. Vercel serves it from its CDN with no server to run, crawlers and link previews get the full text, and the site works without JavaScript. A client-only app would have kept the empty shell. Rendering on each request would add a server for no benefit.
- *Routes.* French at `/`, English at `/en/`, case studies at `/work/<slug>/` and `/en/work/<slug>/`. Every route is a file, so a refresh never 404s. `vercel.json` adds trailing slashes, redirects the old `/all-projects` to `/en/#work`, and sets cache headers: a year for hashed files and fonts, a week for images and data. Unknown paths get the bilingual 404 page with a real 404 status. A catch-all rewrite would have answered them with 200.
- *Markup.* One `<h1>` per page; header, nav, main and footer landmarks; a skip link; the page's `lang` on `<html>`, and on each language switch link.
- *Head tags, per page and language.* Title, description, canonical, `hreflang` (fr, en, x-default), Open Graph (title, description, URL, locale, and a 1200 × 630 image drawn for that page), Twitter card. JSON-LD `Person` on the home pages, `TechArticle` on the case studies. The 404 page and every build other than production are `noindex`.
- *Files.* `robots.txt`; `sitemap.xml` with language alternates; a favicon set (SVG, ICO at 16 and 32 px, Apple touch icon, 192 and 512 px icons, web manifest).

**Phase 5, quality.** The measurements above, the checks below, and a review pass that changed these:

- *Map.* The first WebGL context took about 300 ms on the main thread in a fresh browser, which is what Lighthouse and PageSpeed Insights always use. It moved to a worker.
- *Long pages.* Their first layout took about 100 ms on this machine, four times that on a mid-range phone. Sections below the first screen now use `content-visibility: auto`, which halves it.
- *Header at 320 px.* It overflowed by 17 px. Below 375 px the menu button shows its icon only and keeps "Menu" as its accessible name. Below 360 px the header also drops the marker for the current language and keeps the link to the other one.
- *Tap targets.* A script measured every control outside running text. Three were under 44 px: the language links (40 px wide), the email address (25 to 29 px tall) and the "Work" link in the case study breadcrumb (40 px wide). All three reach 44 px now.
- *Submit button.* It lost keyboard focus while sending, because a disabled button drops focus. It now uses `aria-disabled`.
- *Other projects.* The list included the SQL Server warehouse without a link, against the checkpoint 2 rule. It's gone from the list and stays in the Financial House experience.
- *Home sharing image.* The name ran under the map. It's redrawn, and the generator now fails on any element that overflows.
- *Deployment.* A Vercel build without `VERCEL_ENV` would have shipped a `noindex` production site. The build now stops instead.
- *Install.* npm 11 warned about esbuild's install script on every install. It's approved in `package.json`.

Checks, all passing on the final build:

- axe-core with the WCAG 2.0 to 2.2 A and AA rules: no violations on the 13 pages at 320, 375, 768, 1280 and 1920 px, nor in any opened state (mobile menu, CV menu, form errors, failed send).
- Keyboard. The skip link moves focus to the content. The menu and the CV menu open, close with Escape and give focus back. The timeline slider follows the ARIA slider keys (arrows, Page Up and Page Down for a week, Home and End). The replay button toggles. On a failed submit, an error summary takes focus and its links move to each field. Tabbing through all 13 pages at 375 and 1280 px, each stop shows a focus ring and none hides under the sticky header (WCAG 2.4.11).
- Contact form, with the EmailJS call intercepted and dummy keys. A valid message posts `name`, `email` and `message` to EmailJS. Before the form's script loads, Send leaves the URL as it is and keeps what was typed. Without JavaScript, the form is hidden and a note points to the email address. The copy button copies the address and says so, in both languages.
- Tap targets: every control outside running text is at least 44 × 44 px, on all 13 pages at 320, 375, 768 and 1280 px.
- No horizontal scrolling on any of the 13 pages at 320, 360 and 375 px.
- Console: no errors, except on the 404 page, where Chrome logs the document's own 404 status.
- `npm run lint` and `npm run build`: no warnings.

All of these ran again after the content round below, on the build that includes it.

**Content round, after the report.** It adds your photo, your answer that every job was in Yaoundé, and the TODOs I could fill without numbers only you have.

- *About.* Your photo, cropped to 4:5 by `scripts/assets/make-portrait.mjs` and served as AVIF or WebP at 400 and 800 px (14 to 63 KB). The source photo stays out of the repository. Three paragraphs of bio, written from your background: Cameroon, software engineering then data science, Paris 8, and what you're looking for after Chaumet.
- *Experience.* Every job is in Yaoundé, Cameroon. Source du Pays keeps "Software engineer" and February to June 2022, now without the TODO.
- *Other projects.* A screenshot each, taken from its public page by `scripts/assets/make-shots.mjs`: the two Hugging Face Spaces, the Tableau Public dashboard, and the GitHub README for the diabetes project, which has no live demo. AVIF and WebP at 320 and 640 px, 3 to 26 KB.
- *Case studies.* A "What I'd improve" list for Milan, the job market, Stockz and ShopWise, written from what each repository shows. The train punctuality chapter now says its results are still to come.
- *Fixed on the way.* In production, the Stockz and ShopWise results lists ended with an empty item, where a TODO had been taken out. Empty results are now dropped, like any other empty content.
- *Fixed on the way.* Until the contact form's script loaded, Send made the browser submit the form itself: a GET that put the name, email and message in the page's URL and reloaded the page. The form now uses `method="dialog"`, which browsers don't submit outside a dialog, so Send waits for the script and keeps what was typed.
- *Fixed on the way.* The copy-email test looked for the wrong button, so it had never run. It now fails if the button is missing, and it passes.

**Measurement round, 4 December.** The Stockz and ShopWise results are now measured. The scripts and raw results are in a `bench/` folder in each repository, on a branch named `bench` in both, not merged.

- *Stockz.* Prophet's 30-day forecast, back-tested with `cross_validation` on Apple, Microsoft, Alphabet, Amazon and Tesla (12 cutoffs each, December 2025 to November 2026): 8.1% MAPE, against 4.6% for repeating the last close. Its 95% intervals held the real close 52% of the time. The case study reports this as a finding: the forecast reads as a trend indicator, not a price prediction. The card shows the cache: 22 ms for a cached analysis, against 1.3 s uncached (medians, with the service running locally). "What I'd improve" now follows from the back-test: baselines inside the service, other models, the error shown in the app.
- *ShopWise.* A 3.6 s median over ten uncached searches run locally (all five retailers answered eight of them), and 12.5 s on Render's free tier. The product count was dropped: a local run only counts what its own test searches stored.
- *ShopWise's live demo is back.* The demo's Render Postgres had expired (Render's free databases expire 30 days after creation and are deleted 14 days later), so favourites, price history and alerts failed and the live link was hidden. The demo now runs on Neon's free plan, which doesn't expire, in Oregon like the Render service. ShopWise's `main` now leaves the database out of the Render blueprint, takes `DATABASE_URL` by hand, and tests a pooled connection that sat idle for over a minute before reusing it, because Neon closes connections when it pauses. On your Neon database, the server code created its 11 tables, and a connection left idle for 8 minutes was found closed and replaced; the next query took 1.7 s. Once you set `DATABASE_URL` on Render, a search on the live server answered from all five retailers, and the database recorded it. The case study says the database is on Neon, and the link, the "Live" status and that result are back (`showLive` in `src/content/work/shopwise.js` hides them again if needed).
- *Stockz sentiment.* FinBERT doesn't run on Render, where `transformers` and `torch` aren't installed, and you chose not to pay for an inference API. The case study now says sentiment runs locally only: in the lede, in the `/sentiment` box of the diagram and in "Say what doesn't work yet". "What I'd improve" suggests serving FinBERT from a free Hugging Face Space.
- *Fixed on the way.* French text had no no-break space between a number and "ms".
- *CVs.* Your four PDFs are committed, and every page links them from the header: the French pages to the `_FR` files, the English pages to the others. Their figures match the site's (Milan, the job market, Toit & Trajet).
- *Experience and the last TODOs.* The outcomes you sent are in the experience section, in both languages. The job-market dashboard caption now says the dashboard comes from an earlier run of 3,097 ads. No TODO(Ronic) is left.
- *ShopWise's Glotelho label.* The demo labelled Glotelho "Glotehlo". It's fixed in the ShopWise repository (commit `34a7730` on `main`): the label, the scraper's file name and the tests, plus a step at startup that relabels the rows already saved. A live search after the deploy showed "Glotelho" everywhere.
- *In production.* `refonte` was fast-forwarded into `main` on 4 December. On the live site, the 13 pages pass the same checks at 375 and 1280 px, and the four CVs, the sitemap, `robots.txt` and the 404 page answer as they should. Lighthouse scores the live home pages like the local build: see "On the live site" under "Before and after".
- *LinkedIn.* The profile link led nowhere. It now uses the address you sent, everywhere the site links your profile: under your name on the home page, in the contact section, and in the `sameAs` of the structured data. Your four CVs still link the old address: fix it in their LaTeX source, then replace the PDFs in `public/cv/`.
- Checks run again on this build: lint, the production build, the 13 pages at 375 and 1280 px (status, one h1, no horizontal scrolling, console, islands hydrated), and 320 px on both home pages and the Stockz and ShopWise case studies.

**Review round, 4 December.** Your review list, point by point. It's on `refonte` and not merged: production shows the version above until you say so.

- *Fig. 1 in the hero.* The map left the band under the hero for the hero's right column, on a white panel: the still image is flattened on white, and the live canvas clears to transparent. The figure's title stays before the map in the code, for screen readers, and shows under it. The map now sits at 267–524 px at 1280 × 700 and at 267–564 px at 1536 × 700, all of it above the fold. Before, it started at 743 px at both sizes, below the fold. On a 375 × 812 phone it now starts at 807 px instead of 1,605 px, right under the first screen. "Recent volumes" became a small block under the buttons, with its two figures. On phones the panel runs edge to edge, like the old band.
- *"240 M+ telecom records".* It came from the repository's README, 62 files of about 4 M rows each: an estimate, not a count, and the raw files aren't in the repository. The 52 daily files on this machine hold 267,107,637 rows. The figure can't be traced to the repository, so it's gone from the hero. The case study's "~4 M rows each" is low too (4.1 to 5.9 M per file). Changed on 9 December, at your request: see "Merge, 9 December".
- *Result figures.* The current ones are 22 ms against 1.3 s for Stockz's cache, and 3.6 s for a ShopWise search. They come from the scripts on the `bench` branches: for Stockz, 5 tickers with 10 cached calls each; for ShopWise, 10 uncached searches, eight of which all five retailers answered. The 15 ms, 1.2 s and 2.7 s were first, smaller runs: one run on 3 tickers, and searches where Amazon was blocked 4 times out of 5, so there was less to wait for. Cards and case studies show the current figures, in both languages.
- *Live links, checked on 4 December.* Both work, so both stay. Stockz: the first backtest hung for over 2 minutes while Render's free service woke up; the retry answered in 3 s, and a forecast in 21 s. ShopWise: the server woke in 19 s, then a search took 11.6 s and returned 301 results. The stack now reads "FinBERT (local only)" on the card and in the case study. The structured data keeps the bare name.
- *Project images.* All nine are 16:10 in a 1 px frame. The other projects' pictures come from `make-shots.mjs`, cut from the top of a 1280 × 800 capture, and the diabetes project now shows the dashboard of its Streamlit client, run locally from the repository, instead of the README. The cards got a second pass on 5 December (below). The figures inside the case studies keep their own shapes: they're charts with captions, and cutting them to 16:10 would lose data.
- *CV buttons.* Gone from the hero. The header and the contact section keep them.
- *French typography.* "1er", "1re" and "2e" now raise their suffix wherever they show: running text, Fig. 1's readout, the timeline's labels, the data table. Attributes (`aria-label`, `aria-valuetext`) keep the plain form, which screen readers read as an ordinal. Fig. 1's caption is in the text font.
- *Status line.* The text font at 15 px, darker, on a white chip with a border, instead of grey mono at 13 px. It stays on one line: below 720 px a short version takes over ("Stage chez Chaumet, mars–août 2027", "Intern at Chaumet, March–August 2027"), and below 360 px it drops to 13 px. Measured from 320 to 1536 px in both languages.
- Checks on this build: lint and the production build, without warnings; the 13 pages at 375 and 1280 px (status, one h1, no horizontal scrolling, console, islands hydrated); no horizontal scrolling at 320 px; axe, with no violations on the 13 pages at 320, 375, 768, 1280 and 1920 px; the keyboard and form tests, with EmailJS intercepted and dummy keys; every tap target at least 44 × 44 px.

Lighthouse on both home pages, before (`main`, the version in production) and after (`refonte`), both built and served locally, one right after the other for each page and form factor, medians of three runs:

| Page | Mobile: perf / a11y / BP / SEO | LCP | TBT | Transfer | Desktop: perf / a11y / BP / SEO | LCP | TBT | Transfer |
|---|---|---|---|---|---|---|---|---|
| `/`, before | 100 / 100 / 100 / 100 | 0.8 s | 51 ms | 312 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 402 KB |
| `/`, after | 100 / 100 / 100 / 100 | 0.8 s | 54 ms | 348 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 381 KB |
| `/en/`, before | 100 / 100 / 100 / 100 | 0.8 s | 57 ms | 345 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 402 KB |
| `/en/`, after | 100 / 100 / 100 / 100 | 0.8 s | 60 ms | 347 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 380 KB |

Layout shift is 0.000 in every run, and Lighthouse's CPU benchmark stayed between 2,644 and 2,951 (plugged in). On a phone the French page now loads 348 KB instead of 312 KB, like the English one. After the first paint it also fetches the job-market card (27 KB), which now falls within the distance at which Chrome loads lazy images, and the map's renderer and data (19 KB), because the figure sits higher. The Milan card went from 23 to 13 KB. On desktop the narrower column takes the 640 px still image instead of the 960 px one, so both home pages load about 21 KB less.

**Before the merge, 5 December.** Your last three points, on `refonte` and still not merged.

- *Card images.* One treatment for the five cards, in `scripts/assets/make-thumbs.mjs`. The part of each capture that carries the project becomes a window on the same mat (`--surface-2`), 40 px from the top and the sides at 960 px and running off the bottom edge, with a 1 px edge in the hairline colour; the card keeps its own 1 px frame. A crop shorter than the window goes on in the capture's own background colour, so nothing is drawn in. The crops, in pixels of the source:
  - Toit & Trajet: the count of communes (48 of 1,285), the grid toggle and three rows of communes, without the sidebar (its repository's `docs/capture_site.png`, 470,95,1020,649).
  - Milan: the detector's z-score distribution, with the anomaly threshold at z = 3, whole, from the repository's report (`rapport/figures/zscore-histogram.png`). It replaces zone 1421's New Year's Day. The count of anomalies per day would have repeated Fig. 1's timeline.
  - Job market: the skills, heatmap and map panels of the Tableau dashboard (425,178,975,621), without the header that still says 3,097.
  - Stockz: the four indicators and the performance chart of the backtest view (30,100,1220,700).
  - ShopWise: the search bar, the sort and filter bar and four result cards (40,90,1210,710).

  The app crops show at 0.72 to 0.90 of their captured size. The five pictures weigh 162 KB at 960 px in WebP, against 145 KB before, and their alt texts follow the new crops. The other projects keep their screenshots without a mat: at 320 and 640 px, a mat would leave too little of them. [Before and after](review/cards-before-after.webp).
- *ShopWise's live link.* Kept, with the wait written next to it: "Application en ligne (première recherche ~30 s)" and "Live app (first search ~30 s)", on the card and in the case study, whose "Live" result now says why. On 4 December, with the server asleep, Render took 19 s and then 15.5 s to wake it, and the first search then took 11.6 s and 13.2 s. The page itself opens at once and only the first search waits, so the label says "première recherche" rather than "premier chargement". The text is `liveNote` in `src/content/work/shopwise.js`. Removing the link would hide the one part of the project a visitor can try; the label keeps them from taking the wait for a failure. Stockz's server on Render sleeps too (on 4 December its first backtest hung for over 2 minutes), and its link has no label yet.
- *ShopWise's search.* Fixed on branch `recherche-mot-entier` of the ShopWise repository (commit 2e8825f), pushed but not merged or deployed. The relevance score tested whether the search word was contained in the title, so "casque" gave "Casquette FC Bayern" full marks: it came second by relevance. The retailers' own engines also tolerate typos: sorted by price, the first five results for "casque" were face masks. A search word now counts when it's a whole word of the title, ignoring accents, case and plurals. A result that only has a near form of it, a longer word that starts with it or a word one letter away, is dropped, unless the results use that word mostly in near forms: an abbreviation such as "télé" (téléviseur) or a typo. Words under 4 letters have no near forms, so "sac" keeps "sacoche". Results that share no word with the search stay, because Amazon answers in English and Materiel.net often gives only a brand and a model.

  Before and after on the same results: 12 searches captured from the five retailers on 4 December, run through the old code and the new.

  | Search | Before | After | Dropped |
  |---|---|---|---|
  | casque | 302 | 288 | 9 masks (face care or protection), 2 caps, 3 products that come with a cap (a liqueur, two printers) |
  | robe | 321 | 229 | 67 products with "rose" in the name (soap, deodorants, pink phone cases…), 14 Roberts radios, 6 Robert Charton and Robertson wines, 2 ab wheels ("roue"), 2 food processors ("Robo"), 1 Kobe Bryant video game |
  | casque bluetooth, table, télé, souris, lit, sac, lampe, ordi, écran, clavier | 142 to 404 | the same | none |

  A live search for "casque" through the branch returned 288 results in 4.5 s, with no cap or mask. The 91 server tests pass, 12 of them new, and 6 of those fail on the old code. What it can't catch: a result that shares nothing with the search, such as "Whisky Black Nobel" for "robe", looks the same to it as an English title.
- Checks on this build: lint and the production build, without warnings; no horizontal scrolling on the 13 pages at 320, 375 and 1280 px; the 13 pages at 375 and 1280 px (status, one h1, console, islands hydrated); axe, with no violations on the 13 pages at 320, 375, 768, 1280 and 1920 px; every tap target at least 44 × 44 px, the longer ShopWise link included. Lighthouse wasn't run again: the laptop is on battery, which moves its scores, and the card pictures load lazily, below the first screen.

**Merge, 9 December.** Your answers of 9 December. Everything above is now in production: `refonte` was fast-forwarded into `main` (561becf, then a25cda6), and Vercel deployed both at 16:20 and 16:22 UTC. On the live site, the 13 pages pass at 375 and 1280 px (status, one h1, no console error, no horizontal scrolling, islands hydrated), and the new copy is there. Production had already been the new site since 4 December: this merge brings the review round and the second pass.

- *Milan's figures.* The case study said "62 daily files of ~250 MB and ~4 M rows". On Harvard Dataverse the 62 files weigh 277 to 376 MB: its API gives each file's size, and the 52 files on this machine match theirs to the byte. The project reads those 52. The files for 11 to 20 December aren't on the machine, and the notebook's sliding window already works around that gap. The 52 hold 4,071,711 to 5,918,856 rows each, 267,107,637 in all (`wc -l`). The case study now says this in both languages, and its pipeline figure starts from "52 daily files, 4.1–5.9 M rows each". I didn't download the 10 missing files (3.4 GB) to count their rows.
- *A clipped title.* In the French Milan diagram, the last stage title ran 14 px past the figure and read "Vérification et restituti". It's now "Contrôle et restitution". A check of the 10 diagrams found no other text past its figure or its box.
- *`/fr/`.* The French site is at `/`, so `/fr/` and every page under it answered 404. They now redirect to the same page without the prefix, with temporary redirects in `vercel.json`, in case the French site moves there one day. Vercel adds the final slash before it reads the rules (`trailingSlash`), so each rule is written with the slash too. Checked live: `/fr/work/shopwise` ends on `/work/shopwise/`, and `/fr/en/` on `/en/`.
- *ShopWise's search fix is live.* Checked again on the branch first: the 12 captured searches give the same before and after as on 5 December (table above), and the 91 server tests pass. Then `recherche-mot-entier` was fast-forwarded into ShopWise's `main` (2e8825f), the "Server tests" CI passed, and Render deployed the server and the client at 15:56 UTC. Two live searches for "casque" then returned no cap and no mask: 153 results from Auchan and Materiel.net, then 261 with Glotelho too, the retailer the caps came from. Amazon and Leclerc answered neither, but they did answer "casque audio" in between (324 results from all five). Which retailers answer changes from one search to the next, as in the 4 December measurements.
- *Stockz's live link.* It now reads "Live app (first analysis ~1 min)" and "Application en ligne (première analyse ~1 min)", on the card and in the case study, whose "Live" result says why. Measured on 9 December, as a new visitor each time, after the app had been left unused for 21 and then 17.5 minutes: the first AI forecast took 62.7 s and 59.9 s, and the next one 10.7 s and 13.0 s. The homepage opened in 2.5 s and 4.2 s and the stock page in under a second, so the pages don't need the warning. An earlier cold run took about 115 s from the homepage to the forecast, but its per-step times were lost, so the label rests on the two clean runs. The script and the raw results are on Stockz's `bench` branch (`bench/cold_start.mjs`, `bench/results/cold-start.jsonl`, commit f8cccb2).

**Design pass, 9 and 10 December.** On branch `passe-design`, not merged: production still shows the version above. You picked a mix of the two mockups in [`design-pass/`](design-pass/README.md): mockup B's figures, with A's idea of a different layout for each project. Before and after, production against the branch: the home page at [1280](design-pass/built/overview-1280.webp) and [375 px](design-pass/built/overview-375.webp), and the top of the work section at [1280](design-pass/built/work-1280.webp) and [375 px](design-pass/built/work-375.webp).

- *Palette.* Petrol and vermilion, as in the mockups ([values and contrast](design-pass/README.md#palette-petrol-and-vermilion)). One petrol ramp for magnitude, and one vermilion signal for the subject of each figure and the focus ring, nothing else: buttons are now ink. The deep bands have their own values, checked against their background. Fig. 1 takes the ramp and the signal (`src/map/layout.js`), and its still image, the Open Graph cards, the favicon, the icons and the theme colour follow.
- *Hero.* The status pill with the green dot and the "Recent volumes" block are now one paragraph under the value line: "From March to August 2027, I'll be a Data Client Analyst intern at Maison Chaumet. Recently: 3.29 million energy certificates loaded and 8,679 job ads pulled from three APIs." Without the white panel, the hero is two columns, 5 and 7 of 12: the map is wider and still above the fold at 1280 × 700. "Fig. 1." now starts the figure's title, which shows above the map below 960 px (see "Found by Lighthouse").
- *One layout per project.* The card repeated five times is gone, and `ProjectCard` and `Tags` with it. Toit & Trajet opens on its map. Milan is a finding set large, which points back to Fig. 1, its figure. The job market puts its text first. Stockz is a full-width band on the deep background. ShopWise opens on its figure.
- *Figures 2 to 5.* Each project's screenshot gives way to a figure drawn from that project's data, one mark per record:

  | Figure | One mark per | Data |
  |---|---|---|
  | Fig. 2, Toit & Trajet | Commune: the 1,285 of Île-de-France, Paris as its 20 arrondissements. The 48 that fit both the budget and a one-hour commute are in vermilion; the others take the petrol ramp by commute time. | The project's scenario, rebuilt from its bronze files by `design-pass/tools/toit_rebuild.py`. |
  | Fig. 3, job market | Job ad: the 8,679, in one block per source. The ads that name the skill picked above the figure are in vermilion. | `warehouse.db`, opened read-only by `scripts/figures/job_skills.py`. The skill flags are the pipeline's own. |
  | Fig. 4, Stockz | AMZN trading day: 248, in the back-test's 12 windows of 30 days, with the forecast and each day's error. | The repository's bench back-test, re-run on 7 December by `design-pass/tools/stockz_series.py`. |
  | Fig. 5, ShopWise | Priced result: 217 of the 225 that one search for "souris" brought back, by retailer. The eight offers for the same mouse are in vermilion. | The search, captured from the five scrapers on 4 December by `design-pass/tools/capture_search.py`. |

  `scripts/figures/make-data.mjs` cuts the mockups' data down to the modules in `src/data/`. Run again on 10 December, `job_skills.py` gives the committed `src/data/jobs.js` byte for byte.

  The four work the same way (`src/components/Plot.jsx`). The plot is one tab stop: the arrow keys, Home and End walk the records that matter, and Escape hides the tooltip. Hover, tap and focus show the same tooltip, and a polite live region reads it out. Under each figure, "The numbers behind the figure" opens a table of the same numbers. Each figure is in the HTML from the build, and it hydrates as an island when it nears the screen.
- *Fig. 3's skills.* The picker offers the nine technical skills named in at least 150 ads: Python, SQL, Power BI, CI/CD, Azure, Git, Java, AWS and GCP. R would qualify, with 325 ads, but the pipeline's pattern for it, `\br\b`, also matches "R&D", so it's left out.
- *The job market, corrected.* With the warehouse back, two claims didn't hold. The pipeline checks 47 skills, 40 of them technical, not "about 45": the diagram and the results say so now. And the case study said Tableau reads `warehouse.db` directly, but the dashboard comes from the earlier 3,097-ad run: the copy no longer says so, and the dashboard's box in the diagram now says "an earlier run".
- *"~181" work-study offers: not in the warehouse.* The job market's results still give "~181 work-study (alternance) offers for data analysts and data engineers in Île-de-France", your figure, and the warehouse doesn't give it. The pipeline's own category, Alternance, holds 74 ads in Île-de-France (194 in France). In Île-de-France, 302 ads mention "alternance" in their title or description, and 150 of those have "analyst", "engineer" or "ingénieur" in the title. The figure stays until you choose: keep it, replace it with one of these counts, or drop it.
- *Section titles.* Each section sets its title its own way, instead of the same large title four times. Other projects is an index on a white band, with a smaller title in the left column. Experience has a tall condensed title, and from 960 px its dates and places hold the left column. About sets its title and bio beside the photo, then education and tools side by side. Contact and the footer share the deep band, so every page ends on it.
- *Monospace only for data.* The small grey kickers are gone, from the home page and the case studies. Monospace is left to figure axes and annotations, the numbers in tables, Fig. 1's readout and code. Dates, tool groups, the email address, domains, the language switch, the CV format, the case-study labels, table headers, figure numbers and the lineage diagrams are in the text face.
- *Case studies.* The title opens the page: the kind of project, which was the kicker, is now the first line of the facts. Milan's z-score histogram and Toit & Trajet's grid view, which showed nowhere else, are now Fig. 2 in the results of their case study, and the figures after them are renumbered. The three other card pictures were crops of a figure already in their case study, so they're deleted: 12 files, 218 KB.
- *Tools lists.* Each separator dot stays with the tool before it, so no line starts with a dot, and a tool's name stays on one line.
- *Found by Lighthouse, and fixed.* Two problems that the other checks missed:
  - *The largest element on a phone.* With the shorter hero, the map moved up 95 px and became the largest element of a 412 × 823 screen. When that element is an image, Lighthouse's simulation counts every request finished before the first paint, fonts and scripts included: the largest paint went from 0.8 to 2.9 s, and the mobile score to 94 or 95. Below 960 px, Fig. 1's title now shows above the map, as in the markup, so on that screen the map starts at 790 px, as in production (781 px), and text is the largest element again. The poster is also fetched at high priority. From 960 px nothing moves.
  - *Contrast before scrolling.* Lighthouse checks contrast before any scrolling, while the sections that `content-visibility` skips still have their 900 px placeholder. A taller section spills onto the next one, and the audit read the job-market figure's text against the Stockz band: accessibility 97. The four sections next to a different background now get a placeholder that covers their real height, measured from 320 to 1920 px. My axe runs scrolled through each page first, which is why they missed it: the check now also runs before scrolling, at 11 widths.
- *Weight.* JavaScript at load is unchanged at 47 KB gzipped. Once every island of the home page has loaded, it comes to 104 KB, against 61 KB in production: the four figures add 43 KB, and the Toit & Trajet map, its 1,285 communes included, is 29 KB of that. The French home page's HTML grows from 12 to 33 KB gzipped, with the four figures drawn in and their tables.
- Checks on this build: lint and the production build, without warnings. Axe finds no violations on the 13 pages at 320, 375, 768, 1280 and 1920 px, nor with a menu open or the form showing its errors. Run before any scrolling, as Lighthouse runs it, its contrast rule finds nothing on six pages (both home pages, three case studies and the 404 page) at 11 widths from 320 to 1920 px. The keyboard and form tests pass, with EmailJS intercepted and dummy keys: 106 checks, a focus walk of every page at 375 and 1280 px among them. The four figures pass their keyboard, hover, tap and picker tests in Chrome, Firefox and WebKit, at 1280 px in English and 375 px in French, every tooltip inside its figure. The 13 pages at 375 and 1280 px answer with the right status and one h1, every island hydrates, and the console stays clean, apart from the 404 page reporting its own 404. There's no horizontal scrolling at 320, 375, 768, 1280 or 1920 px, and every tap target is at least 44 × 44 px. Fig. 1's map sits at 193–524 px at 1280 × 700, so all of it is above the fold, at 200–557 px at 1366 × 768 and at 193–571 px at 1536 × 700.

Lighthouse on both home pages, before (`main`, the version in production) and after (`passe-design`), both production builds served locally with compression, one right after the other for each page and form factor, medians of three runs, plugged in:

| Page | Mobile: perf / a11y / BP / SEO | LCP | TBT | Transfer | Desktop: perf / a11y / BP / SEO | LCP | TBT | Transfer |
|---|---|---|---|---|---|---|---|---|
| `/`, before | 100 / 100 / 100 / 100 | 0.8 s | 87 ms | 351 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 377 KB |
| `/`, after | 100 / 100 / 100 / 100 | 0.9 s | 49 ms | 303 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 303 KB |
| `/en/`, before | 100 / 100 / 100 / 100 | 0.8 s | 51 ms | 350 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 376 KB |
| `/en/`, after | 100 / 100 / 100 / 100 | 0.9 s | 48 ms | 302 KB | 100 / 100 / 100 / 100 | 0.6 s | 0 ms | 302 KB |

Layout shift is 0.000 in every run, and Lighthouse's CPU benchmark stayed between 2,797 and 2,933. On a phone the largest paint comes 0.15 s later, mostly because the HTML now carries the four figures (33 KB compressed instead of 12). The first load is lighter, 302 KB instead of 350 KB, because the three card pictures are gone and the figures' code loads only when they near the screen.

## Screenshots

`design-pass/built/`: production against `passe-design`, side by side, on 10 December. The whole home page at 1280 and 375 px, shown at 30 % and 50 % of its size, and the top of the work section at full size.

![Home page at 1280 px: production, then the design pass](design-pass/built/overview-1280.webp)

![Top of the work section at 1280 px: production, then the design pass](design-pass/built/work-1280.webp)

Also in `design-pass/built/`: the [whole home page](design-pass/built/overview-375.webp) and the [top of the work section](design-pass/built/work-375.webp) at 375 px.

`review/`: the hero before and after the review round, at 1280 × 700 and 375 × 812 px, as the first screen shows it, and at 375 px from the top of the page [down to the end of Fig. 1](review/hero-375-to-fig1.webp); the five card pictures before and after the second pass. That last one uses a viewport as tall as the capture, not a full-page screenshot: Chrome's full-page captures sometimes catch the map as a blurred low-resolution tile, on both versions. Screenshots of the screen itself show it sharp, checked over 20 seconds and after scrolling away and back.

![Hero at 1280 × 700 px, before and after the review round](review/hero-1280.webp)

![Hero at 375 × 812 px, before and after the review round](review/hero-375.webp)

![The five card pictures before and after the second pass](review/cards-before-after.webp)

`after/<width>/<page>.webp`: every page, full length, at 375, 768, 1280 and 1920 px. `compare/`: the old site and the new one side by side, in the same viewport. Both show the site as merged on 4 December, before the review round.

![Home at 1280 px, before and after](compare/hero-1280.webp)

![Home at 375 px, before and after](compare/hero-375.webp)

![Work at 1280 px, before and after](compare/work-1280.webp)

Also in `compare/`: the home page at [768](compare/hero-768.webp) and [1920 px](compare/hero-1920.webp), the work section at [375 px](compare/work-375.webp), experience at [1280 px](compare/experience-1280.webp), contact at [375](compare/contact-375.webp) and [1280 px](compare/contact-1280.webp), and the 404 page at [1280 px](compare/not-found-1280.webp).

## Still to write

No TODO(Ronic) is left: `npm run todos` finds none. If a new one is added, preview builds show it as a mark in the page and production builds leave it out. French lines are in brackets below.

**Before you share the site**

| What | Where |
|---|---|
| Read through what I filled in by inference, in the table below. | |

**Filled in by inference: check these**

You asked me to fill what I could. These no longer carry a TODO, so production shows them as written.

| What | Where |
|---|---|
| Job market: the dashboard caption says it comes from an earlier run of 3,097 ads | `src/content/work/job-market.js:126` (`:224`) |
| Source du Pays: "Software engineer", February to June 2022, as your current site lists them | `src/content/site.js:138`, `:139` (`:355`, `:356`) |
| The About bio, three paragraphs in your voice | `src/content/site.js:154` (`:371`) |
| Job market: "~181" work-study offers, your figure. The warehouse doesn't give it: see "Design pass". Keep it, replace it or drop it? | `src/content/work/job-market.js:119` (`:217`) |
| "What I'd improve" for Milan, the job market and ShopWise | `src/content/work/milan.js:131` (`:228`); `job-market.js:129` (`:227`); `shopwise.js:133` (`:221`) |
| Stockz: the "What I'd improve" item about a free Hugging Face Space for FinBERT | `src/content/work/stockz.js:141` (`:246`) |
| Train punctuality: "the results are still to come" | `src/content/work/toit-et-trajet.js:211` (`:383`) |
| Each project's year, taken from its repository's commit dates | the `year` of each file in `src/content/work/` |

## Not done, and why

- **PageSpeed Insights.** The live numbers come from Lighthouse on this laptop, and they move with its power state. PageSpeed Insights runs the same test on Google's machines: run it on the live URL at pagespeed.web.dev.
- **The Tableau dashboard.** It still shows an earlier run of 3,097 ads, and its caption now says so. Republish it from the 8,679-ad warehouse, then shorten the caption.
- **FinBERT online.** The case study now says sentiment runs locally only. A free Hugging Face Space could serve it online; not started.
- **The `bench` branches.** Stockz and ShopWise each have their measurement scripts on a branch named `bench`, not merged.
- **A real message through the form.** None was sent, as you asked: every test intercepted the EmailJS call and used dummy keys. Send yourself one test message now that the site is in production.
- **A live train punctuality chart.** The data sits in a local Postgres with no public endpoint (Phase 0), so the chapter shows the design and the decisions, without live numbers.
- **Other projects left out.** Météo Analytics and the IARD data-quality pipeline have no public repository. Edu Chat's repository wasn't found; if its Streamlit app is still online, it counts as a live demo and can be added. The Real-time Transaction Scoring Engine is probably the CreditFraudPrediction work, which is listed. A public `SQL_data_warehouse` repository exists on your GitHub: add it to `src/content/others.js` if you want it listed.
- **The Job_Scrappers author line.** Fixed on branch `corriger-nom-readme` of that repository, not merged.
- **Preact instead of React.** It would save about 35 KB of JavaScript, but at 47 KB the site is far below the 200 KB budget, so React stays.

## How the contact form sends

The form posts from the browser to the EmailJS REST API, `POST https://api.emailjs.com/api/v1.0/email/send`, with the service ID, template ID and public key the old site already used (`VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY`, set in Vercel). It sends the same three fields as the old form, `name`, `email` and `message`, so the existing EmailJS template works as it is.

Before sending, it checks the fields and shows errors under each one, with a summary that takes focus. While sending, the button reads "Sending…". Then it shows either a success message or a failure message with your email address as a link. A hidden `website` field catches bots: when it's filled, the form shows success and sends nothing. Requests time out after 15 seconds. Without JavaScript, the form is hidden and a note points to the email address on the page. Before the form's script has loaded, Send does nothing and keeps what was typed: the form uses `method="dialog"`, which browsers don't submit outside a dialog, so a message can't end up in the page's URL.

If the EmailJS variables are set for Production only in Vercel, preview deployments show the failure message, with the email link.

---

The notes below were written during Phases 0 to 2. They stay as they were, except the Phase 2 "where to look" table and the checkpoint answers, updated for the final build.

## Phase 0 · Audit

### Stack and structure

| Area | What is there |
|---|---|
| Build | Vite 4.4, React 18.2, Tailwind 3.4, esbuild pinned to 0.18.20. `.npmrc` sets two keys npm does not recognise (warning on every command). |
| Routing | `BrowserRouter` (react-router-dom 7): `/`, `/all-projects` (lazy), `*` (client-side 404). No `vercel.json`, so `/all-projects` returns a real 404 on direct load or refresh (checked with curl). |
| Content | Hard-coded in `src/constants/index.js` (nav, rotating words, filler cards, 3D skill list, experience) and `src/constants/projects.js` (11 projects, 5 of them placeholders: "Coming Soon", "Confidential Project", "Project Alpha/Beta/Gamma"). No i18n. |
| Motion | GSAP + ScrollTrigger + SplitText on every section (scrubbed fades in and out), Lenis smooth scroll, custom cursor, loading screen tied to the 3D loader. `gsap` is imported everywhere but not declared in `package.json`. |
| 3D | react-three-fiber 8, drei 9, postprocessing (bloom + vignette on 3 scenes). 8 WebGL canvases on the home page: hero (business man + canvas-texture dashboard), work (desk model with project screenshot), skills (5 separate canvases), contact (retro desk). |
| Form | EmailJS (`emailjs.sendForm`, keys from `VITE_APP_EMAILJS_*` at build time). Only `required` validation, no honeypot, status message disappears after 5 s. |
| Fonts | Mona Sans and Orbitron from the Google Fonts CSS API (render-blocking; Orbitron only draws the loader percentage). |
| SEO | One static `index.html` for every route, empty `#root` until JS runs. Relative `og:image`. No `robots.txt`, no `sitemap.xml` (both 404), no canonical, no structured data. |
| Quality | `npm run lint` passes. `npm run build` prints 5 warnings: 4 CSS-nesting errors in `src/index.css` (nested rules starting with `nav`, `img`, `label`…) and the >500 KB chunk warning. `index.css` also contains a Tailwind v4 `@theme` block that Tailwind 3 ignores. |

### Measurements

Lighthouse 13.6, default throttling, headless Chrome 158. "Live" is https://ronic-portfolio3-d.vercel.app/; "local" is the current `main` built and served with gzip.

| | Live mobile | Live desktop | Local mobile | Local desktop |
|---|---|---|---|---|
| Performance | **35** | **47** | 34 | 47 |
| Accessibility | 92 | 92 | 92 | 92 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 91 | 91 | 83 ¹ | 83 ¹ |
| First contentful paint | 3.5 s | 0.5 s | 3.4 s | 0.5 s |
| Largest contentful paint | **25.6 s** | 4.4 s | 28.4 s | 4.6 s |
| Total blocking time | **10,310 ms** | 1,870 ms | 9,960 ms | 1,850 ms |
| Cumulative layout shift | 0.005 | 0.001 | 0.003 | 0.001 |
| Speed index | 5.0 s | 1.4 s | 5.5 s | 1.3 s |
| Transfer, first load | 5,144 KB, 60 requests | same | 5,051 KB | same |
| JavaScript (gzip) | 414 KB, one 1.41 MB bundle | same | 401 KB | same |

¹ The local static server answers `/robots.txt` with `index.html`, which Lighthouse 13 flags; the live site answers 404, which it skips.

Where the 5.1 MB goes (live, mobile): 3D models and textures 4,090 KB (80 %), images 543 KB, JavaScript 414 KB, fonts 86 KB, CSS 9 KB. Largest requests: `m720_mouse_Normal.png` 1,009 KB (a normal map for a computer mouse), `systemUnit_Normal.png` 568 KB, the JS bundle 414 KB, `Speaker_Normal_DirectX.png` 398 KB, `Computer.bin` 351 KB, `business_man.glb` 310 KB, `data_center_low-poly.glb` 290 KB.

Raw 3D assets in `public/models`: 7.9 MB. Files in `public/` that nothing references: 2.5 MB (`office_room.glb` 977 KB, `images/logos/snowflake.png` 617 KB, `images/logos/databricks.png` 597 KB, `Computer/thumbnail.jpeg` 237 KB, and 14 smaller files).

### Accessibility and UX, measured

- axe-core (WCAG 2.2 AA rules, after scrolling the whole page): 3 violations. `aria-prohibited-attr` ×4 (SplitText puts `aria-label` on plain `div` titles), `svg-img-alt` ×2 (footer icons), `target-size` ×2 (8 px carousel dots).
- Automated contrast checks pass only because text faded out by scroll animations sits at opacity 0 and is skipped.
- 6 `<h1>` on the home page (three hero lines and three job titles), section titles are `div`s.
- 36 images without `width`/`height`. No `mailto:`, LinkedIn or CV link anywhere.
- Keyboard focus is the browser's default 1 px ring; nothing designed.
- The nav marks "Skills" as the current section at the top of the page and over Contact.
- On a 375 px screen the avatar renders behind the headline and the value sentence is set at 10 px.
- No console errors or warnings during the screenshot runs.

"Before" screenshots of every section at 375, 768, 1280 and 1920 px are in `before/<width>/`, plus `/all-projects` (reached by client-side navigation, since a direct load 404s) and the 404 page.

### What the repositories can support

Facts below come from the project READMEs and data files, so the new site can use them without inventing anything.

- **toit-et-trajet**: Airflow, dbt, PostgreSQL + PostGIS, r5py, FastAPI, React. 3.29 M DPE certificates, 39 employment hubs, 47 documented decisions in `docs/decisions.md`. Result: 48 communes are affordable and under an hour away for a 26-year-old on a professionalisation contract (La Défense 3 days, Saint-Denis 2 days); none for a first-year apprentice on €994 a month.
- **Train punctuality**: it already exists as the `realtime/` service of toit-et-trajet. PRIM only exposes SIRI-Lite, not GTFS-RT (tested with a real key on 22 Aug 2026, decision #34). Collection has been running since then into a partitioned Postgres table that feeds `gold.fiabilite_ligne`. The data sits in a local database with no public endpoint, so a live chart on the site needs something deployed first.
- **4g-5g-anomaly-detection**: the repo ships its exports (`viz/*.bin`, 52 days × 24 h × 10,000 cells). From them: 63,407 flagged cell-hours out of 12.48 M; daily peaks on 1 Nov (52 cells, All Saints' Day), 7 Dec (50, Sant'Ambrogio), 25 Dec (423), 31 Dec (360) and 1 Jan (1,140), against a median day of 4. 11–20 Dec are missing from the export. README: 99.2 % calendar match when two channels agree.
- **Job_Scrappers**: 8,679 job ads after deduplication (APEC 2,467, Adzuna 4,813, France Travail 1,399), about 45 skills tracked, 32 pytest tests, SQLite star schema, Tableau Public dashboard. The current site still quotes an older run (3,097 postings, 1,095 companies).
- **stockz**: Next.js + FastAPI; Prophet forecasts, FinBERT sentiment, Gemini summary; yfinance, Finnhub, MongoDB, Inngest. Live at stockz.vercel.app.
- **ShopWise**: Angular 19, layered Flask API, curl_cffi scrapers for 5 retailers, APScheduler price alerts, PostgreSQL, Firebase auth, Docker, Render, GitHub Actions.

## Phase 1 · Three art directions

All three share the same rules: real data or real artefacts only, one accent colour, sentence case, text readable at first paint, no scroll reveals, no custom cursor, AA contrast everywhere (ratios below are WCAG 2.2, computed, not estimated). Fonts are free (OFL) and will be self-hosted from Fontsource as woff2 with `font-display: swap` and metric-matched fallbacks.

### A · Signal: the site is a data product

**Concept.** The hero is an output of my own pipeline: Milan's 10,000 cells drawn as a city of columns, with the 1,140 cells my detector flagged on 1 January 2014 in signal orange, captioned like a figure with its source. Proof instead of decoration, and the 3D finally means something.

**Why it fits.** A data engineer's job is to turn raw sources into something trustworthy and legible. This direction does that on the first screen, then keeps the same instrument-like rigour everywhere: tabular numbers, captions, metadata in mono.

- **Type.** Archivo (variable, width 112–118, weight 720–800) for the name, titles and key numbers; IBM Plex Sans 400/500/600 for reading; IBM Plex Mono 400/500 for data, captions and stacks.
- **Scale.** 13 · 15 · 17 · 22 · 30 · 40 · 52 · 72 · 104 px (fluid between 360 and 1440 px). Body 17/1.6, 60–75 characters.
- **Colour** (on bg `#0B0D10`): surface `#14171C`; text `#ECEEF1` 16.7:1; text-2 `#A7AEB8` 8.7:1; text-3 `#858C97` 5.7:1; accent signal `#FF6B2C` 6.9:1 (dark text on it: 6.9:1); interactive borders `#666E7A` 3.8:1; success `#3FD68F` 10.4:1; warning `#F2B33D` 10.5:1; error `#FF6B85` 7.1:1.
- **Grid.** 12 columns from 961 px, 4 below; gutter 16–24 px; margin 20–64 px; max 1440 px. Spacing 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128. Radius 2 px on controls, 0 on figures. 1 px hairlines `#252A31`; focus 2 px accent ring, 3 px offset.
- **Motion.** 150 ms press, 180 ms hover, 240 ms menus, `cubic-bezier(.2,.8,.2,1)`. Only the data moves: the figure plays the 24 hours of 1 January once (about 12 s) and stops on the busiest hour, with a visible play/pause and scrubber. Reduced motion: still frame.
- **3D.** One WebGL canvas, home page only: 10,000 instanced columns in a single draw call (raw WebGL2, a few KB instead of three.js + R3F). Mounted after first paint when idle and visible, `dpr` ≤ 1.5, paused off-screen. A pre-rendered AVIF of the same frame shows first and stays for reduced motion, no WebGL or Save-Data. The mockup draws it in 2D canvas from the real export.
- **Mockup.** `directions/a-signal.html`

### B · Field notes: an engineering notebook

**Concept.** A calm, editorial site in the tradition of a well-kept lab notebook: a serif headline that says who I am in one sentence, margin notes for the numbers, and static, annotated figures drawn from my own exports.

**Why it fits.** Data work is mostly reasoning and documentation; this direction makes the case studies (decisions, trade-offs, limits) the main event and reads well for recruiters who are not engineers.

- **Type.** Newsreader (display optical size, 400 + italic) for headlines, titles and decks; Atkinson Hyperlegible Next 400/500/700 for reading; Atkinson Hyperlegible Mono for captions, metadata and chart ticks.
- **Scale.** 13 · 15 · 18 · 22 · 28 · 36 · 46 · 60 · 84 px. Body 18/1.6.
- **Colour** (on paper `#F6F3EC`): surface `#ECE7DC`; ink `#1A1917` 15.9:1; ink-2 `#4B4842` 8.2:1; ink-3 `#6A665E` 5.2:1; accent cobalt `#2340C4` 7.3:1 (paper text on it: 7.3:1); interactive borders `#827C71` 3.7:1 (3.4:1 on surface); success `#1D6B40` 5.9:1; warning `#8A5300` 5.7:1; error `#B3261E` 5.9:1.
- **Grid.** 12 columns: text in 1–8 or 1–9, margin notes and captions in 10–12. 4 columns below 961 px, notes fall inline. Spacing 4 · 8 · 12 · 16 · 24 · 32 · 48 · 72 · 96 · 144. Radius 0; rules carry the structure (1 px ink above sections, double rule under the masthead).
- **Motion.** Almost none: 150 ms colour and underline, 200 ms series highlight on hover or focus. Nothing depends on motion.
- **3D.** None. Figures are SVG generated at build time.
- **Mockup.** `directions/b-field-notes.html`

### C · Lineage: the work as a pipeline graph

**Concept.** Three of my pipelines drawn as one lineage graph, from real sources (APEC, France Travail, ADEME, IDFM, PRIM, Telecom Italia…) to what people use (Tableau, an API and site, a 3D map). Selecting a project traces its path.

**Why it fits.** It shows breadth of sources and the shape of my work at a glance, in the visual language data engineers already use (dbt docs, DAGs).

- **Type.** Martian Mono (width 100, weight 600, tight tracking) for the name, titles and numbers, condensed cut for node labels; Hanken Grotesk 400–700 for reading.
- **Scale.** 13 · 15 · 17 · 21 · 26 · 34 · 44 · 58 · 76 px. Body 17/1.55.
- **Colour** (on bg `#F1F1EC`): surface `#FFFFFF`; ink `#0F0F0E` 16.9:1; ink-2 `#45453F` 8.5:1; ink-3 `#66665F` 5.1:1; accent marker yellow `#FFD400`, fill only, always with ink text (13.4:1) and an ink border; success `#12703A` 5.4:1; warning `#8F4E00` 5.7:1; error `#B42318` 5.8:1.
- **Grid.** 12/4 columns, 8-point spacing (8 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 120), a visible 24 px drafting grid inside figures only. Radius 0, 1 px ink structure, 1.5 px ink controls.
- **Motion.** Only data flow: the traced path's edges carry a 900 ms dash loop. Buttons press by 2 px in 150 ms. Reduced motion: highlight without flow.
- **3D.** None. SVG graph from a small JSON of real nodes; a vertical chain on phones.
- **Mockup.** `directions/c-lineage.html`

### Recommendation: A · Signal

- It is the only direction where the first screen is itself proof. A recruiter reads name, role, value and two CTAs in the left half; a tech lead sees a real output of my pipeline on the right, with its source.
- It keeps what was worth keeping from the current site (a 3D identity) and gives it a meaning, at a fraction of the cost: one canvas, a few KB of WebGL, a static first frame for LCP.
- Its figure-and-caption system scales to the case studies: every architecture diagram and chart gets the same "Fig. n" treatment.
- B is the safer and more legible option and the best for long case studies, but on its own it lacks the punch you asked for. C is the most "data engineer" concept but gets dense fast and depends on one diagram for its identity.

Open questions for checkpoint 1: which direction, and whether you are happy for the Milan project to carry the hero (it is your most visual dataset, while toit-et-trajet is your strongest data-engineering story and leads the work grid).

## Phase 2 · Structure and copy

Checkpoint 2, 2 December 2026. All the copy, in English and French, lives in `src/content/`. In Phase 2 a script rendered it into a static review prototype published under `/redesign/` on preview deployments; Phase 3 removed the prototype, since the site itself now renders the same modules.

### Where to look

| What | Path |
|---|---|
| Home | `/` (French) and `/en/` (English) |
| Case studies | `/work/<slug>/` and `/en/work/<slug>/` |
| Slugs | `toit-et-trajet`, `milan-telecom-anomalies`, `data-job-market`, `stockz`, `shopwise` |
| Train punctuality chapter | `/work/toit-et-trajet/#train-punctuality` |
| 404 | any unknown path, one page in both languages |
| Before and after, side by side | `compare/` and `after/` in this folder |

### Checkpoint 1: what each point became

1. **Lineage figure.** Every case study shows its architecture as a lineage diagram: sources on the left, steps in the middle, what people use on the right, dashed boxes for parts still in progress. It is drawn as SVG from the nodes in each content file, becomes a list of steps with their "feeds" links on narrow screens, and has a text version. Toit & Trajet's comes first and is the largest: 7 sources, 5 stages.
2. **A different site, not the old one improved.** Light paper ground instead of near-black, black type, orange only for data marks and the main button, the name set large where the 3D character was, and no loader, custom cursor or scroll fades. Checked against the before screenshots in `compare/`.
3. **Hero figure.** The first frame is the final state: 1 January 2014, 1,140 zones in orange, and the timeline under the map ends on the spike. "Replay the 52 days" plays them in about six seconds and stops on 1 January. It follows the clock, so a slow phone skips days instead of stretching the replay. With reduced motion the button is not there and the frame stays still. The timeline is also a slider (arrow keys, Page Up/Down for a week, Home/End): hovering previews a day, a click or tap selects it, and the numbers are in a table under the figure.
4. **Plain-language caption.** "My anomaly detector found Christmas and New Year on its own, across 10,000 telecom zones in Milan." I wrote Christmas and New Year rather than New Year's Eve because the data says so: 1,140 zones flagged on 1 January, 423 on 25 December, 360 on 31 December, against 4 on a median day. The technical line sits under it (z > 3 against the zone's usual weekday pattern, the calendar used only to check, the missing days, the data licence) with a link to the case study.
5. **Milan in the hero, Toit & Trajet first in the work list,** as the wide featured card. Order: Toit & Trajet, Milan, job market, Stockz, ShopWise.
6. **Train punctuality is a chapter of Toit & Trajet,** anchor `#train-punctuality`, listed in the page contents. It keeps the SIRI-Lite vs GTFS-RT decision (tested with a real key on 22 August 2026) and the change-only writes into daily Postgres partitions.
7. **Status:** "Prototype · 2026", followed by the pipeline stages already complete.
8. **Placeholders removed:** Coming Soon, Confidential Project, Project Alpha, Project Beta, Project Gamma. Also left out of the five case studies, though real: Real-time Transaction Scoring Engine (linked to `#` on the current site), Population Health Management Platform (repo `diabetes_guard_ai`, a diabetes classifier on the Pima dataset, so the old title claims more than the repo shows), Edu Chat (live Streamlit app) and Sales Dashboard (Tableau Public). They are ML and BI work rather than pipelines; see question 4.
9. **8,679 job ads** everywhere (the current site says 3,097). The "Takougnag" typo in the Job_Scrappers README is fixed on a branch of that repository, ready to merge.
10. **Preview:** branch `refonte`, pushed; preview deployments build these pages.

### Information architecture

**Home** (`/` in French, `/en/` in English, as decided at checkpoint 2), one page:

1. Header: name, then Work, Experience, About, Contact, a CV button and the EN/FR switch. Below 960 px the links fold into a menu button.
2. Hero: status line, name, role, one sentence on what I build, three volumes as proof (240 M+ telecom records, 3.29 M energy certificates, 8,679 job ads), "See selected work" and "Download CV", GitHub and LinkedIn.
3. Fig. 1: the Milan figure described above.
4. Selected work: five projects, each with its type, year, the question it answers, one result, the stack and a link to its case study.
5. Experience: three roles, with outcomes still to write.
6. About: photo, three or four sentences, education, skills by group.
7. Contact: email with a copy button, a short form, other places to find me.

**Case study** (`/work/<slug>/`, `/en/work/<slug>/`): breadcrumb, title, one-line question, facts (type, status, year, stack, links), key result, contents, then Context, Problem, Data sources (table), Architecture (lineage figure), Decisions and trade-offs, Results (figures with captions), What I'd improve, Links, next project. Toit & Trajet adds its train punctuality chapter after the results.

**404**: a "0 rows" query result with the path that was asked for, and links home and to the work.

**Languages**: French at `/`, English at `/en/`, same slugs; the switch keeps you on the same page. French copy follows French typography: narrow no-break spaces in numbers and before ; ? ! %, no-break spaces before : and inside « », "1er janvier".

### Design v2: daylight

Same type and grid as the Phase 1 mockup of A, new colours on a light ground. Ratios are WCAG 2.2, computed.

| Token | Value | On bg `#F3F3EF` | On surface `#FFFFFF` |
|---|---|---|---|
| text | `#121316` | 16.7:1 | 18.6:1 |
| text-2 | `#44474D` | 8.4:1 | 9.3:1 |
| text-3 | `#5F626A` | 5.5:1 | 6.1:1 |
| ui-border (controls) | `#80838A` | 3.4:1 | 3.8:1 |
| accent (fills and data marks only) | `#FF5B1F` | 2.8:1, never used as a mark on bg | 3.1:1 |
| text on accent (main button) | `#121316` on `#FF5B1F` | 6.0:1 | |
| accent-ink (accent as text, focus ring) | `#B23A07` | 5.4:1 | 6.0:1 |
| success | `#12703F` | 5.5:1 | 6.2:1 |
| error | `#BF2A2F` | 5.3:1 | 5.9:1 |

Charts sit on white so the orange marks reach 3:1. Type: Archivo for the name and titles, IBM Plex Sans for reading, IBM Plex Mono for data and captions (from Google Fonts in the prototype, self-hosted in Phase 3). Motion: 150, 200 and 300 ms, nothing on scroll.

### Found while writing the copy

- **Job market:** the Tableau Public dashboard still shows the 3,097-ad run. The case study links to it with a TODO to republish it from the 8,679-ad warehouse.
- **Toit & Trajet:** the repository has no DVF source (rents come from the ANIL map and Paris rent control), so the copy does not mention DVF. The README gives the 48-commune result for a 26-year-old on a professionalisation contract, decision #46 says 28; the site leaves the age out, the repository needs one of them fixed.
- **Job_Scrappers:** the author line says "Université Paris 8 (IA & Data Science)"; worth checking against the programme's real name.
- **Milan:** the figure's numbers are the internet channel (checked in `eda.ipynb`), recomputed from `viz/anomaly.bin`.

### Prototype performance

The hero map redraws 10,000 columns in a 2D canvas: median 14 ms on a desktop, 117 ms on a 390 px phone emulated with a 4× CPU slowdown. That is fine for the still frame and for scrubbing; during a replay, slow phones show fewer days. Phase 3 keeps the Phase 1 plan: one WebGL2 instanced draw call, with the still frame shown first as an image.

### Checkpoint 2: your answers

1. **Email:** ronictakougang@gmail.com, published with a copy button.
2. **CV:** two PDFs per language, "CV — Data Analyst" and "CV — Data Engineer", supplied by you in `public/cv/`.
3. **Languages:** French first, at `/`; English at `/en/`.
4. **Other projects:** a short list after the case studies, only work with a public repository or a live demo.
5. **Content:** education, status line, Milan and job market results, the Financial House n8n chatbot, Win Technology, the Toit & Trajet status and the skills list (without R) went into `src/content/`.
6. **Contact form:** keep EmailJS, add a visible email to copy as a fallback, send nothing real.

The list of what is still missing is in the report at the top of this file (`npm run todos` prints it with current line numbers).
