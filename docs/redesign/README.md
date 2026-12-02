# Portfolio redesign: working notes

Phase 0 (audit) and Phase 1 (art directions), 2 December 2026.
Open `directions/index.html` to compare the three mockups.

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
