# ronic-portfolio3-d

Source of [ronic-portfolio3-d.vercel.app](https://ronic-portfolio3-d.vercel.app/), the portfolio of Ronic Takougang, data engineer and data analyst. French at `/`, English at `/en/`.

Every page is rendered to HTML at build time with React, so it reads and ranks without JavaScript. Five small parts are then hydrated in the browser: the header menus, the Fig. 1 map of Milan, the email copy button, the contact form and the path shown on the 404 page. The map draws 10,000 columns in one WebGL2 call, in a worker where the browser allows it, and shows a pre-rendered image until then.

## Run it

Node 18 or later.

```bash
npm install
npm run dev      # http://localhost:5173, each page rendered on request
npm run build    # dist/: every page as HTML, plus sitemap.xml and robots.txt
npm run lint
npm run todos    # content still missing, with file:line
```

## Where things are

| Path | What |
|---|---|
| `src/content/` | All the text, in English and French. One file per case study in `work/`. |
| `src/pages/`, `src/components/` | Page templates and building blocks, rendered at build time. |
| `src/islands/` | The parts hydrated in the browser. |
| `src/map/` | The Fig. 1 renderer: WebGL2, a 2D canvas fallback, the worker. |
| `src/styles/site.css` | The one stylesheet, built on design tokens (custom properties). |
| `src/entry-server.jsx`, `scripts/prerender.mjs` | Static rendering, head tags, sitemap and robots.txt. |
| `scripts/assets/` | Generators for the map poster, the icons, the Open Graph images, the other projects' screenshots and the About portrait. |
| `docs/redesign/` | The redesign report, the three art directions and before/after screenshots. |

## Content

Text lives in `src/content/`. Strings accept `**bold**`, `` `code` ``, `[text](url)` and `[TODO(Ronic): note]` for something still missing: preview builds show TODO marks, production builds leave them out, along with any section that would be empty without them.

CV files go in `public/cv/`, with the names listed in `src/content/site.js`. Production builds only link the files that exist.

## Builds and deployment

Vercel builds every push with the settings in `vercel.json`. A production build (`VERCEL_ENV=production`) is indexable and drops the TODO marks; every other build is `noindex`.

The contact form sends through EmailJS, configured at build time:

```
VITE_APP_EMAILJS_SERVICE_ID=
VITE_APP_EMAILJS_TEMPLATE_ID=
VITE_APP_EMAILJS_PUBLIC_KEY=
```

The template receives `name`, `email` and `message`.

## Regenerating assets

The generators run by hand, in headless Chrome, and need two packages the site itself does not:

```bash
npm install --no-save playwright sharp
node scripts/assets/make-poster.mjs   # Fig. 1 poster, drawn by the site's own renderer
node scripts/assets/make-icons.mjs    # favicon set from public/favicon.svg
node scripts/assets/make-og.mjs       # Open Graph images, one per page and language
node scripts/assets/make-shots.mjs    # "Other projects" screenshots, from their public pages
node scripts/assets/make-portrait.mjs <photo>   # the About portrait, from a source photo kept outside the repo
```

## Credits

Fonts: Archivo and IBM Plex, under the SIL Open Font License (`public/fonts/`). Milan data: Telecom Italia Big Data Challenge, [Harvard Dataverse](https://doi.org/10.7910/DVN/EGZHFV), ODbL.
