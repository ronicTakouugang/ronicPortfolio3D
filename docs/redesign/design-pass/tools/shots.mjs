// Screenshots of the design-pass mockups: serves the repo root (the mockups load the site's fonts and
// images from public/), opens each page in headless Chrome and writes full-page PNGs.
// Run from the repo root: node docs/redesign/design-pass/tools/shots.mjs [out-dir] [page.html ...]
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { chromium } from 'playwright'
import { root } from '../../../../scripts/assets/browser.mjs'

const outDir = path.resolve(process.argv[2] || path.join(root, 'docs/redesign/design-pass/previews/raw'))
const pages = process.argv.slice(3).length ? process.argv.slice(3) : ['a-report.html', 'b-records.html']
fs.mkdirSync(outDir, { recursive: true })

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.bin': 'application/octet-stream' }
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(4175, r))

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
try {
  for (const name of pages) {
    for (const [label, width, height, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      await page.goto(`http://localhost:4175/docs/redesign/design-pass/${name}`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      const file = path.join(outDir, `${name.replace('.html', '')}-${label}.png`)
      await page.screenshot({ path: file, fullPage: true })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      console.log(`${file}  overflow ${overflow}px  ${errors.length ? 'ERRORS: ' + errors.join(' | ') : 'no errors'}`)
      await ctx.close()
    }
  }
} finally {
  await browser.close()
  server.close()
}
