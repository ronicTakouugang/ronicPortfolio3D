// Preview images for docs/redesign/design-pass/index.html: for each mockup, the first screen at 1440 and
// at 390 px, and the start of the work section at 1440 px. WebP, written to design-pass/previews/.
// Run from the repo root: node docs/redesign/design-pass/tools/previews.mjs
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import sharp from 'sharp'
import { chromium } from 'playwright'
import { root } from '../../../../scripts/assets/browser.mjs'

const outDir = path.join(root, 'docs/redesign/design-pass/previews')
fs.mkdirSync(outDir, { recursive: true })

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(4177, r))

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
async function shoot(name, width, height, mobile, clipTo) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile })
  const page = await ctx.newPage()
  await page.goto(`http://localhost:4177/docs/redesign/design-pass/${name}`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  let clip = { x: 0, y: 0, width, height }
  if (clipTo) {
    const y = await page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY, clipTo)
    clip = { x: 0, y: Math.round(y), width, height: 1200 }
  }
  const png = await page.screenshot({ clip, fullPage: Boolean(clipTo) })
  await ctx.close()
  return png
}
try {
  for (const name of ['a-report.html', 'b-records.html']) {
    const base = name.replace('.html', '')
    const shots = [
      [`${base}-desktop`, await shoot(name, 1440, 900, false)],
      [`${base}-work`, await shoot(name, 1440, 900, false, '#work')],
      [`${base}-mobile`, await shoot(name, 390, 844, true)],
    ]
    for (const [file, png] of shots) {
      const info = await sharp(png).webp({ quality: 78 }).toFile(path.join(outDir, `${file}.webp`))
      console.log(`${file}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`)
    }
  }
} finally {
  await browser.close()
  server.close()
}
