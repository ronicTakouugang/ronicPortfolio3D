// Open Graph images, 1200 × 630, one per page and language (public/og/): the home card carries the
// name, the role and the Fig. 1 map; each case study card carries its title and key result. Drawn as
// HTML with the site's fonts and colours, then captured in Chrome.
// Run after make-poster.mjs: node scripts/assets/make-og.mjs   (see browser.mjs for the extra packages)
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { withBrowser, root } from './browser.mjs'
import { site } from '../../src/content/site.js'
import { work } from '../../src/content/work/index.js'
import { POSTER } from '../../src/data/poster.js'
import { plain, stackLabel, typo } from '../../src/lib/text.js'

const out = path.join(root, 'public/og')
fs.mkdirSync(out, { recursive: true })

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const t = (s, lang) => esc(typo(plain(s), lang))
const DOMAIN = 'ronic-portfolio3-d.vercel.app'
const KICKER = { en: 'Case study', fr: 'Étude de cas' }

const css = `
@font-face { font-family: Archivo; src: url(/fonts/archivo-latin-wdth.woff2) format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: Plex; src: url(/fonts/ibm-plex-sans-latin-wght.woff2) format('woff2'); font-weight: 100 700; }
@font-face { font-family: PlexMono; src: url(/fonts/ibm-plex-mono-latin-400.woff2) format('woff2'); font-weight: 400; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; background: #F3F3EF; color: #121316; font-family: Plex;
  padding: 44px 64px 40px; display: flex; flex-direction: column; -webkit-font-smoothing: antialiased; }
.top { display: flex; justify-content: space-between; align-items: center; font: 400 20px/1 PlexMono; color: #5F626A; }
.mark { display: flex; align-items: flex-end; gap: 4px; height: 26px; }
.mark i { display: block; width: 7px; background: #121316; }
.mark i:nth-child(1) { height: 11px; } .mark i:nth-child(2) { height: 18px; } .mark i:nth-child(3) { height: 26px; background: #FF5B1F; }
.foot { margin-top: auto; border-top: 2px solid #121316; padding-top: 14px; display: flex; justify-content: space-between;
  font: 400 19px/1.2 PlexMono; color: #44474D; }
.display { font-family: Archivo; font-variation-settings: "wdth" 112; font-weight: 760; letter-spacing: -0.033em; }
.figure { font-family: Archivo; font-variation-settings: "wdth" 100; font-weight: 780; letter-spacing: -0.035em; color: #B23A07; white-space: nowrap; }
`

const mark = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>'

function homeCard(lang) {
  const s = site[lang]
  const f = s.hero.figure
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}
  .name { margin-top: 30px; font-size: 108px; line-height: 0.9; white-space: nowrap; }
  .main { display: grid; grid-template-columns: 1fr 540px; gap: 36px; margin-top: 26px; align-items: start; }
  .role { font: 500 34px/1.2 Plex; letter-spacing: -0.01em; }
  .status { margin-top: 18px; font: 400 20px/1.45 PlexMono; color: #44474D; }
  .map { background: #FFFFFF; border: 1px solid #D5D5CE; }
  .map img { width: 100%; display: block; }
  .cap { margin-top: 8px; font: 400 17px/1.3 PlexMono; color: #5F626A; }
  </style></head><body>
  <div class="top"><span>${esc(s.meta.siteName)}</span>${mark}</div>
  <h1 class="display name">${esc(s.hero.name)}</h1>
  <div class="main">
    <div><p class="role">${t(s.hero.role, lang)}</p><p class="status">${t(s.hero.status, lang)}</p></div>
    <figure><div class="map"><img src="/images/fig1/${POSTER.name}-1280.webp" alt=""></div>
      <figcaption class="cap">${esc(f.number)} · Milan · ${t(f.ticks.jan, lang)} 2014</figcaption></figure>
  </div>
  <div class="foot"><span>${DOMAIN}</span><span>${t(s.work.title, lang)} · ${t(s.nav.experience, lang)} · ${t(s.nav.contact, lang)}</span></div>
  </body></html>`
}

function caseCard(p, lang) {
  const s = site[lang]
  const c = p[lang]
  const figure = plain(c.cardResult.figure)
  const long = plain(c.title).length > 24
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}
  .kicker { margin-top: 34px; font: 400 21px/1.3 PlexMono; color: #5F626A; }
  .title { margin-top: 12px; font-size: ${long ? 76 : 96}px; line-height: 0.96; max-width: 1040px; }
  .result { margin-top: auto; margin-bottom: 28px; display: grid; grid-template-columns: auto 1fr; gap: 30px; align-items: start; }
  .result .figure { font-size: ${figure.length > 6 ? 84 : 128}px; line-height: 0.82; }
  .result p { font: 400 27px/1.35 Plex; max-width: 640px; }
  </style></head><body>
  <div class="top"><span>${esc(s.hero.name)} · ${t(s.hero.role, lang)}</span>${mark}</div>
  <p class="kicker">${esc(KICKER[lang])} · ${t(c.kind, lang)} · ${esc(p.year)}</p>
  <h1 class="display title">${t(c.title, lang)}</h1>
  <div class="result"><span class="figure">${t(figure, lang)}</span><p>${t(c.cardResult.text, lang)}</p></div>
  <div class="foot"><span>${DOMAIN}</span><span>${t(p.stack.slice(0, 4).map((s) => stackLabel(s, lang)).join(' · '), lang)}</span></div>
  </body></html>`
}

const cards = []
for (const lang of ['fr', 'en']) {
  cards.push([`home-${lang}`, homeCard(lang)])
  for (const p of work) cards.push([`${p.slug}-${lang}`, caseCard(p, lang)])
}

await withBrowser(async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  for (const [name, html] of cards) {
    await page.route(`${base}/__og`, (route) => route.fulfill({ contentType: 'text/html', body: html }))
    await page.goto(`${base}/__og`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    // The page must fit, and no block may spill out of its own box (text running under a neighbour).
    const overflow = await page.evaluate(() => {
      if (document.body.scrollHeight > 630 || document.body.scrollWidth > 1200) return 'body'
      const spill = [...document.body.querySelectorAll('*')].find((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
      return spill ? `${spill.tagName.toLowerCase()}.${spill.className}` : null
    })
    if (overflow) throw new Error(`${name}: ${overflow} does not fit`)
    const shot = await page.screenshot({ type: 'png' })
    const file = path.join(out, `${name}.png`)
    await sharp(shot).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toFile(file)
    await page.unroute(`${base}/__og`)
    console.log(`${name}.png: ${fs.statSync(file).size} B`)
  }
})
