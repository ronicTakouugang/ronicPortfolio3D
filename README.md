# Ronic Takougang · data portfolio

A bilingual data engineering portfolio where every figure is drawn from the real data of the projects it presents.

**Live:** [ronic-portfolio3-d.vercel.app](https://ronic-portfolio3-d.vercel.app/) (French at `/`, English at [`/en/`](https://ronic-portfolio3-d.vercel.app/en/))

<p>
  <img src="docs/readme/home-desktop.webp" alt="Home page on a 1440 px screen: the name, a short introduction, and Fig. 1, an isometric map of Milan's 10,000 zones with the ones flagged on 1 January 2014 in vermilion, above a bar chart of flagged zones per day." width="74%">
  <img src="docs/readme/home-phone.webp" alt="Home page on a phone: the name, then the daily bar chart of flagged zones from Fig. 1 in the first screen." width="23%">
</p>

## What's interesting here

- **Figures built from project data, not mock-ups.** Seven figures. Each reads the project's own outputs: the Milan anomaly detector's flags, 8,679 job ads from a SQLite warehouse, a Prophet back-test, a captured price search. The scripts are in [`scripts/figures/`](scripts/figures/) and [`docs/redesign/design-pass/tools/`](docs/redesign/design-pass/tools/), and each data file says where its numbers come from.
- **Static HTML first, JavaScript where it's needed.** All 13 pages are rendered to HTML at build time with React. Only the interactive parts ("islands") hydrate in the browser, most of them when they scroll near the viewport. The English home page loads **56 KB of compressed JavaScript**, plus **4 KB** for the map's worker. The whole first visit is **305 KB** on desktop and **326 KB** on a phone, fonts included. Measured on the live site with an empty cache, 10 Dec 2026.
- **One WebGL canvas, drawn off the main thread.** Fig. 1 draws 10,000 columns in one instanced WebGL2 call, inside a Web Worker through `OffscreenCanvas` where the browser supports it. Otherwise it runs on the main thread, with a Canvas 2D fallback. A pre-rendered AVIF/WebP image of the same map shows until the first frame is ready. The map data is a 15 KB binary file.
- **Lighthouse: 100 for Accessibility, Best Practices and SEO.** Lighthouse 12.8.2 on the live home page, 10 Dec 2026: mobile preset on `/en/`, desktop preset on `/` and `/en/`. The desktop runs also measured an LCP of 0.5–0.6 s and a CLS of 0.
- **Accessible by construction.**
  - axe reports 0 WCAG 2.2 A/AA violations on all 13 pages, at 320, 375, 768, 1280 and 1920 px.
  - Every figure has a data table behind it.
  - The Fig. 1 timeline is a slider that works from the keyboard (arrows, Page Up/Down, Home, End).
  - The replay animation is turned off under `prefers-reduced-motion`.
  - Without JavaScript, the contact form gives way to a note with the email address.
- **French and English, as separate pages.** Each page has its own URL per language, linked with `hreflang` (plus `x-default`), with canonical URLs, Open Graph images per page and language, JSON-LD and a sitemap.

## How it's built

**Stack:**
- React 18, rendered to static HTML at build time with `vite build --ssr` and [`scripts/prerender.mjs`](scripts/prerender.mjs), then hydrated as islands.
- Vite 4.
- WebGL2 and Canvas 2D for Fig. 1; SVG for the other figures.
- One CSS file built on design tokens.
- Hosted on Vercel; the contact form sends through EmailJS.

```mermaid
flowchart LR
  subgraph projects["Project data (outside this repo)"]
    milan["Milan anomaly outputs"]
    toit["Toit & Trajet bronze files"]
    jobs["Job market warehouse.db"]
    stockz["Stockz back-test"]
    shop["ShopWise search capture"]
  end
  projects -- "scripts/figures/<br>design-pass tools" --> data["src/data/*.js<br>public/data/milan-map.bin"]
  content["src/content/<br>FR + EN text"] --> react["React pages and components"]
  data --> react
  react -- "vite build --ssr<br>+ prerender.mjs" --> dist["dist/: 13 HTML pages,<br>sitemap.xml, robots.txt"]
  dist --> vercel["Vercel"] --> browser["Browser"]
  browser -- "entry-client.jsx" --> islands["Islands: header, figures,<br>contact form"]
  islands --> worker["Fig. 1 worker:<br>OffscreenCanvas + WebGL2"]
```

| Path | What |
|---|---|
| [`src/content/`](src/content/) | All the text, in English and French. One file per case study in `work/`. |
| [`src/data/`](src/data/) | Figure data, generated (each file says by what). |
| [`src/pages/`](src/pages/), [`src/components/`](src/components/) | Page templates and building blocks, rendered at build time. |
| [`src/islands/`](src/islands/) | The parts hydrated in the browser. |
| [`src/map/`](src/map/) | The Fig. 1 renderer: WebGL2, Canvas 2D fallback, worker. |
| [`src/styles/site.css`](src/styles/site.css) | The one stylesheet. |
| [`scripts/`](scripts/) | Pre-rendering, figure data (`figures/`), generated images and icons (`assets/`). |
| [`docs/redesign/`](docs/redesign/) | The redesign report, the art directions and the design pass. |

## Run it locally

Node 20.19 or later (ESLint 10's minimum; Vite alone runs on 16).

```bash
npm install
npm run dev       # http://localhost:5173, each page rendered on request
npm run build     # dist/: every page as HTML, plus sitemap.xml and robots.txt
npm run preview   # serves dist/ at http://localhost:4173
npm run lint
npm run todos     # content still missing, with file:line
```

**Environment variables.** Optional for development. Without them, the contact form can't send.

```
VITE_APP_EMAILJS_SERVICE_ID
VITE_APP_EMAILJS_TEMPLATE_ID
VITE_APP_EMAILJS_PUBLIC_KEY
VERCEL_ENV=production   # set by Vercel on production builds
```

The EmailJS template receives `name`, `email` and `message`.

A build with `VERCEL_ENV=production` is indexable and drops the `[TODO(Ronic): …]` marks. Every other build is `noindex` and shows those marks.

## Data and figures

| Figure | Data | Built by |
|---|---|---|
| Fig. 1, Milan map and timeline | Flagged zones per day, internet channel, recomputed from `viz/anomaly.bin` in [4g-5g-anomaly-detection](https://github.com/ronicTakouugang/4g-5g-anomaly-detection). | [`src/data/milan.js`](src/data/milan.js) and `public/data/milan-map.bin` (the conversion script isn't in this repo). Image: [`scripts/assets/make-poster.mjs`](scripts/assets/make-poster.mjs). |
| Fig. 2, Toit & Trajet | The project's scenario, rebuilt from its bronze files with DuckDB. | [`toit_rebuild.py`](docs/redesign/design-pass/tools/toit_rebuild.py), then [`make-data.mjs`](scripts/figures/make-data.mjs). |
| Fig. 3, Milan detection settings | Anomalies per setting and how many fall on a known event day, from the saved outputs of `eda.ipynb` (cells 65–66). | [`src/data/milan-match.js`](src/data/milan-match.js), copied by hand. |
| Fig. 4, job market | The 8,679 ads in the pipeline's warehouse, by source, and the skills each names. | [`job_skills.py`](scripts/figures/job_skills.py), with the warehouse opened read-only. |
| Fig. 5, Stockz | AMZN's back-test, 12 windows of 30 days, re-run with the project's bench script. | [`stockz_series.py`](docs/redesign/design-pass/tools/stockz_series.py), then [`make-data.mjs`](scripts/figures/make-data.mjs). |
| Fig. 6, ShopWise | One search for "souris" from the five scrapers, captured on 4 Dec 2026. | [`capture_search.py`](docs/redesign/design-pass/tools/capture_search.py), then [`make-data.mjs`](scripts/figures/make-data.mjs). |
| Fig. 7, experience | Dates from the CV. | [`src/content/site.js`](src/content/site.js). |

[`docs/redesign/design-pass/README.md`](docs/redesign/design-pass/README.md) records what each figure was checked against. The job market's work-study count has its own query in [`work_study.sql`](scripts/figures/work_study.sql).

**Licences of the data:**
- Milan: Telecom Italia Big Data Challenge, [Harvard Dataverse](https://doi.org/10.7910/DVN/EGZHFV), ODbL.
- Every other source (ADEME, ANIL, IDFM, the job APIs, and so on) is listed on the case study page of the project that uses it.

## Design

[PRODUCT.md](PRODUCT.md) says who the site is for and the rules it keeps:
- Lighthouse 95 or more on mobile;
- axe clean;
- a table for every figure;
- motion only for data.

[DESIGN.md](DESIGN.md) documents the visual system: petrol and vermilion on paper, Archivo and IBM Plex, and the tokens in `site.css`.

## Licence and contact

There is no open-source licence. The code is public to read, but the text, CV and photos are mine; ask before reusing them.

Fonts: Archivo and IBM Plex, SIL Open Font License ([`public/fonts/`](public/fonts/)). The data licences are listed above.

**Contact:**
- [ronictakougang@gmail.com](mailto:ronictakougang@gmail.com)
- [LinkedIn](https://www.linkedin.com/in/takougang-ronic-4912b7248/)
