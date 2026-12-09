// Fig. 1 poster: 1 January 2014 drawn by the site's own WebGL renderer at twice the largest width,
// flattened on the page's paper (#F7F6F1, --bg in site.css) and written as AVIF and WebP at the widths in
// src/data/poster.js, into public/images/fig1/.
// Run: node scripts/assets/make-poster.mjs   (see browser.mjs for the two extra packages)
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { withBrowser, root } from './browser.mjs'
import { POSTER } from '../../src/data/poster.js'
import { counts } from '../../src/data/milan.js'

const out = path.join(root, 'public/images/fig1')
fs.mkdirSync(out, { recursive: true })

await withBrowser(async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: POSTER.width + 80, height: POSTER.height + 80 } })
  await page.goto(`${base}/404.html`)
  const dataUrl = await page.evaluate(
    async ({ counts, width, height }) => {
      const canvas = document.createElement('canvas')
      canvas.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;z-index:99`
      document.body.append(canvas)
      const { createMap } = await import('/src/map/renderer.js')
      const map = await createMap(canvas, {
        url: '/data/milan-map.bin',
        counts,
        dpr: 2,
        preserveDrawingBuffer: true,
      })
      if (map.kind !== 'webgl2') throw new Error(`expected WebGL2, got ${map.kind}`)
      map.show(counts.length - 1)
      map.flush()
      return canvas.toDataURL('image/png')
    },
    { counts, width: POSTER.width, height: POSTER.height },
  )
  const flat = await sharp(Buffer.from(dataUrl.split(',')[1], 'base64'))
    .flatten({ background: '#F7F6F1' })
    .toBuffer()
  for (const width of POSTER.widths) {
    const img = sharp(flat).resize({ width, kernel: 'lanczos3' })
    const avif = path.join(out, `${POSTER.name}-${width}.avif`)
    const webp = path.join(out, `${POSTER.name}-${width}.webp`)
    await img.clone().avif({ quality: 60, effort: 8, chromaSubsampling: '4:4:4' }).toFile(avif)
    await img.clone().webp({ quality: 82, effort: 6 }).toFile(webp)
    console.log(`${width}px: ${fs.statSync(avif).size} B AVIF, ${fs.statSync(webp).size} B WebP`)
  }
})
