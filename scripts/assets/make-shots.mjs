// Screenshots of the "other projects": the two Hugging Face Spaces, the diabetes project's Streamlit
// client and the static image Tableau Public publishes for the sales dashboard. Each becomes a 16:10
// picture at 320 and 640 px, in AVIF and WebP (public/images/others/<id>-<width>.<ext>), cut from the
// top of a 1280 × 800 capture. They are small, so they show the whole view, without the mat of the
// case-study screenshots (make-thumbs.mjs).
// Run by hand: node scripts/assets/make-shots.mjs [id ...]   (see browser.mjs for the extra packages)
// Spaces sleep when nobody visits them: the script wakes them and waits until they answer.
// The diabetes project has no public deployment: start its client from a clone of the repository
// first (cd client && streamlit run app.py --server.port 8599), or set DIABETES_URL.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { chromium } from 'playwright'
import { root } from './browser.mjs'

const out = path.join(root, 'public/images/others')
const WIDTHS = [320, 640]
const VIEWPORT = { width: 1280, height: 800 }

// Streamlit's own toolbar and decoration are not part of the app.
const STREAMLIT_CHROME = `
  header[data-testid="stHeader"], [data-testid="stToolbar"], [data-testid="stDecoration"],
  [data-testid="stStatusWidget"], #MainMenu, footer { display: none !important; }`

// Waits until the app has drawn real text, not Streamlit's loading skeleton.
const appText = (page) =>
  page.waitForFunction(
    () => (document.querySelector('[data-testid="stAppViewContainer"]')?.innerText ?? '').trim().length > 20,
    null,
    { timeout: 180_000 },
  )

// menu: a page to open first from the app's sidebar menu (streamlit-option-menu draws it in an iframe).
async function streamlit(page, url, { menu } = {}) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180_000 })
  await appText(page)
  if (menu) {
    await page.waitForTimeout(3000)
    const frame = page.frames().find((f) => f.url().includes('option_menu'))
    if (!frame) throw new Error(`${url}: no sidebar menu`)
    await frame.getByText(menu, { exact: true }).first().click()
    await page.waitForFunction((m) => document.body.innerText.includes(m), menu, { timeout: 60_000 })
  }
  // Images, charts and animations finish after the text.
  await page.waitForTimeout(10_000)
  await page.addStyleTag({ content: STREAMLIT_CHROME })
  await page.waitForTimeout(500)
  return page.screenshot()
}

async function staticImage(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

const shots = {
  'credit-fraud': (page) => streamlit(page, 'https://ronictk89-creditfraudprediction.hf.space/', { menu: 'Visualisation' }),
  diagnobot: (page) => streamlit(page, 'https://ronictk89-diagnobot.hf.space/'),
  diabetes: (page) => streamlit(page, process.env.DIABETES_URL ?? 'http://localhost:8599/'),
  'sales-dashboards': () =>
    staticImage('https://public.tableau.com/static/images/Sa/SalesCustomerDashboards_17701527739330/SalesDashboard/1.png'),
}

const only = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
try {
  for (const [id, take] of Object.entries(shots)) {
    if (only.length && !only.includes(id)) continue
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: 1 })
    const png = await take(page)
    await page.close()
    for (const w of WIDTHS) {
      // 16:10 from the top of the capture, where each app shows its title and main view.
      const img = sharp(png).resize(w, Math.round((w * 10) / 16), { fit: 'cover', position: 'top' })
      await img.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(out, `${id}-${w}.avif`))
      await img.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(out, `${id}-${w}.webp`))
    }
    console.log(`${id}: done`)
  }
} finally {
  await browser.close()
}
