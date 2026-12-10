# Design pass: two mockups of the home page

9 December 2026. Two static mockups that take "everything is drawn from my data" in two ways. You picked a mix the same day: B's figures, with A's idea of a different layout for each project. It's built on branch `passe-design`, and "Design pass" in the [main report](../README.md) says what changed.

- [index.html](index.html): both mockups side by side, at 1440 and 390 px.
- [a-report.html](a-report.html) and [b-records.html](b-records.html): the mockups. They open from the file system, because their data is embedded in `assets/data.js`. Open them from inside the repository: they load the site's own fonts and images from `public/`.

Both keep the structure, content and copy of the home page. Links go nowhere, and the contact form sends nothing.

## The two takes

**A · Report.** The home page reads like a short report, Fig. 1 to Fig. 5.
- *Figures.* A commune map, two bar panels, a price line with each window's error below it, and a price strip.
- *Layouts.* Each project has its own: the map leads for Toit & Trajet, Milan is a quote that points back to Fig. 1, text comes first for the job market, and the figure comes first for ShopWise.
- *Deep bands.* Stockz is a full-width deep band, and so is Contact.
- *Titles.* The name is set wide across the page. "Selected work" is big, "Other projects" sits on a white band, and "Experience" is condensed and holds the left column.

**B · Records.** Every figure draws its records one at a time, like Fig. 1's 10,000 columns.
- *Figures.* 1,285 communes as dots, 8,679 job ads as squares, 248 trading days in 12 small panels, and 217 search results in a swarm.
- *Layout.* The name is condensed, on two lines. Fig. 1 runs full width.
- *Deep band.* The five projects share one deep band.
- *Other sections.* Other projects run four across, Experience is in three columns, About sits on white, and Contact is on paper with the form on white.

**Gone from both:**
- the status pill: it's now a sentence in the hero;
- the small grey monospace kickers: monospace is left only on axis ticks and on the numbers in tables;
- the identical card ×5;
- the four identical section titles.

There's no 3D beyond Fig. 1, no scroll animation, no custom cursor, and no gradient or glass. Every interaction reveals data.

## Where each figure's data comes from

| Figure | Data | Check |
|---|---|---|
| Fig. 1, Milan | The site's own map data and renderer (`src/map/`), re-rendered in the new palette by `tools/make-fig1.mjs`. The day bars come from `src/data/milan.js`. | Same data as production. |
| Fig. 2, Toit & Trajet | Rebuilt from the project's bronze files with DuckDB (`tools/toit_rebuild.py`). It ports the dbt models, the `calc_budget()` macro and the API's query as literally as possible.<br>Scenario: a professionalisation-contract apprentice (28, bac+) on €1,875 a month, in a 25 m² studio with energy labels A to G. Time is split 60% at La Défense and 40% at Université Paris 8, with the walk to Paris 8 (14 min) from the project's own capture. | Reproduces the documented results: **48** communes; **0** for a first-year apprentice on €994, whose affordable communes are all at least **84 min** from Université Paris 8 by transit. Paris is drawn as its 20 arrondissements. |
| Fig. 3, job market | The pipeline's README and data catalogue: 8,679 ads after deduplication (APEC 2,467, Adzuna 4,813, France Travail 1,399), and how much of each description each search endpoint returns. | **Stand-in**, see below. |
| Fig. 4, Stockz | The bench back-test (`bench/forecast_backtest.py` on Stockz's `bench` branch), re-run on 7 December 2026 with the same data window, Prophet settings and seed. Every scored day is kept, not just the scores (`tools/stockz_series.py`). | AMZN's 12 per-window errors match the saved results exactly (so do TSLA's). AAPL, MSFT and GOOGL differ by up to 0.27, 0.65 and 0.81 point, so they aren't drawn. The "14 out of 60" comes from the saved results. |
| Fig. 5, ShopWise | One search for "souris", captured on 4 December 2026 from ShopWise's five scrapers before any ranking (`tools/capture_search.py`). Prices are read the way ShopWise's `extract_price` reads them. | 225 results, 217 of them priced. The Logitech M171 appears 8 times at 3 retailers, from €11.95 to €19.06. |

The tables under each figure ("The numbers behind the figure") are built from the same `assets/data.js`.

## What couldn't be built, and why

1. **Job market: skills or ads by region.** Both need `data/warehouse.db`. It's in `.gitignore`, so it isn't in the repository, and it isn't on this machine either. Re-running the pipeline needs your France Travail and Adzuna API keys, and it would produce a new run rather than the 8,679-ad one. Both mockups show a labelled stand-in instead: ads per source, and how much of each ad the source returns. Ways forward:
   - you regenerate the warehouse, and I draw the real figure from it;
   - we use the Tableau dashboard's data instead. It's an earlier run, with 3,097 ads, so the caption would have to say so;
   - we keep the stand-in.

   *Since then:* the warehouse turned up on this machine on 9 December, with its 8,679 ads. The built Fig. 3 draws them from it, one square per ad, with a skill picker: see the main report. The mockups still show the stand-in.
2. **ShopWise: one product at five retailers.** No product came up at all five in the captured searches. For "souris", Leclerc returned nothing, and none of Amazon's 32 results is an M171. The other candidate was the Sony WH-CH520 from the "casque" search: it came up at Amazon, Glotelho and Auchan, with a price at only the last two. The figure shows every result of the search, with the one product found at three retailers highlighted.
3. **Toit & Trajet, small gaps.**
   - The table that completes the geocoding of DPE certificates isn't in the files. It has no effect here: every certificate in the files is already geocoded.
   - 458 communes have no energy data for studios. Their tooltip says "before energy" instead of guessing.
   - The rebuild counts 806 communes with at least 30 certificates, where the project's README says 805. Neither mockup uses that number.

## Palette: petrol and vermilion

There's one sequential ramp (petrol, light to dark) and one signal (vermilion). The signal marks the subject of each figure, the focus ring and nothing else, so buttons are ink. The one exception is mockup A's dark contact band, where the send button is vermilion with ink text. On deep sections the ramp flips, so the step closest to the background always means "low".

| Token | Paper `#F7F6F1` | Deep `#0D1E27` |
|---|---|---|
| Ink, ink-2, ink-3 (text) | `#12191F` 16.4:1, `#464E55` 7.8:1, `#5C656B` 5.5:1 | `#EBEFF2` 14.7:1, `#BBC6CD` 9.8:1, `#99A7B0` 6.9:1 |
| Data ramp, steps 1 to 5 | `#6BB9DF` `#3899C5` `#0F7BA7` `#016085` `#034866` | `#016085` `#0F7BA7` `#3899C5` `#6BB9DF` `#A2D6F0` |
| Signal (marks) | `#E64A1B`, 3.6:1 | `#F0662B`, 5.4:1 |
| Signal as text and focus ring | `#C0401C`, 4.9:1 | `#F0662B`, 5.4:1 |
| Control borders | `#80868C`, 3.4:1 | `#7C8D97`, 5.0:1 |

Checked with a palette validator: colour distances (ΔE) in OKLab, for normal vision and simulated colour blindness, and WCAG 2.2 contrast.
- Both ramps pass every ordinal check: one hue (4° spread), lightness monotone, visible gaps between steps. The light end clears the surface: 2.02:1 on paper, 2.45:1 on deep.
- The signal against each step of the ramp, in both modes:
  - colour-blind separation ΔE 17.3 to 24.0, against a target of 8;
  - normal vision ΔE 28.8 to 36.9, against a floor of 15.
- The validator warns that the two lightest paper steps (2.0:1 and 3.0:1) are under 3:1. Those steps mark the far communes, which are context. Every value is also in the figure's table, and the 48 are labelled and listed.
- Its categorical checks (lightness band, chroma floor) fail when the ramp's steps are run as categories. That's expected: they're steps of one hue, never categories.

## Interaction contract

The same in every figure, in both mockups:
- **One tab stop.** The plot is a `role="group"` whose label says what the arrow keys do.
- **Keys.** Arrow keys, Home and End walk the records that matter, and Escape hides the tooltip:
  - Fig. 1: the 52 days;
  - Fig. 2: the 48 communes, most money left first;
  - Fig. 3: the 3 sources;
  - Fig. 4: the 12 windows;
  - Fig. 5: the 8 M171 offers, cheapest first.
- **Tooltip and live region.** A tooltip shows the record on hover, tap or focus, and a polite live region reads it out.
- **Table.** Under every figure, a table holds the same numbers.
- **Real size.** Each figure is drawn at its real width, so its text keeps its CSS size on a phone, and it's drawn again when the width changes.

Tested in Chrome at 1440 and 390 px: no console error, no horizontal scrolling, and each figure walked with the keyboard, its tooltip inside the viewport.

## Building it: the plan, and what was done

- **Weight.** `assets/data.js` weighs 482 KB, and 444 KB of it is the Toit & Trajet geometry. The plan: draw the map at build time and load the commune details only on interaction. *Done:* each figure is drawn into the HTML at build time, as SVG. `scripts/figures/make-data.mjs` cuts the data down to what the figures draw, in `src/data/`, with each commune reduced to a point. The details load with the figure's island when it nears the screen, not on interaction: the Toit & Trajet island, data included, weighs about 30 KB gzipped.
- **Code.** The figures are plain SVG, with no library. *Done:* they're islands, like the Milan map (`src/islands/`), and share their keyboard, tooltip and live region (`src/components/Plot.jsx`).
- **Fig. 1.** It changes colour in `src/map/layout.js` (`GREY_LO`, `GREY_HI` and `FLAG`). `tools/make-fig1.mjs` has the values. *Done.*
- **Copy.** Every new caption needs its French version. *Done*, for every caption, label and tooltip.
- **Stockz.** The daily series behind Fig. 4 would be committed to Stockz's `bench` branch, next to the saved scores. *Not done:* the series is in this repository only (`assets/data.js`, then `src/data/stockz.js`).

## Regenerate

From `docs/redesign/design-pass/`:

1. **Inputs, in a work folder.**
   - `python tools/toit_rebuild.py <toit-et-trajet repo> <work>/toit-48.json` (DuckDB).
   - `python tools/stockz_series.py <stockz repo>/bench/results/forecast-backtest.json <work>/stockz-series.json --end 2026-12-03` (Prophet, yfinance; Stockz's `bench` branch). Then copy that `forecast-backtest.json` into `<work>/` as well.
   - `python tools/capture_search.py <ShopWise server folder> <work>/search-capture casque souris`. A new capture gives new results: the one in `data.js` is from 4 December 2026.
2. **Data.** `python -X utf8 tools/prep_design_data.py <work> <toit-et-trajet repo> assets/data.js` (Shapely 2.2). Rebuilt this way on 9 December, it gives a file identical to the one committed.
3. **Fig. 1.** `node docs/redesign/design-pass/tools/make-fig1.mjs`, from the repository root.
4. **Screenshots.** From the repository root:
   - `node docs/redesign/design-pass/tools/shots.mjs <out folder>`: full pages, and it reports console errors and horizontal scrolling;
   - `node docs/redesign/design-pass/tools/previews.mjs`: the images in `previews/`.
