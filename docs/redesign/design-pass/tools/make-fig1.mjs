// Fig. 1 in the proposed palette, for the design-pass mockups: the site's own map renderer (Canvas 2D
// path, src/map/canvas2d.js) with its grey ramp and flag colours swapped for the petrol ramp and the
// vermilion signal, 1 January 2014. Written with transparency, so it sits on any background.
// Run from the repo root: node docs/redesign/design-pass/tools/make-fig1.mjs
import path from 'node:path'
import sharp from 'sharp'
import { withBrowser, root } from '../../../../scripts/assets/browser.mjs'
import { counts } from '../../../../src/data/milan.js'

const out = path.join(root, 'docs/redesign/design-pass/assets')
const W = 1720
const H = 860

// Columns: OKLab steps between the ramp's lightest tint and its middle step; the flagged columns
// take the signal colour on top and darker shades of it on the two sides.
const LO = [220, 232, 238] // #DCE8EE, a pale tint of the ramp
const HI = [24, 107, 145] // #186B91, between ramp steps 3 and 4
const FLAG = { left: [166, 52, 18], right: [204, 63, 23], top: [230, 74, 27] } // #E64A1B on top

await withBrowser(async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: W + 80, height: H + 80 } })
  await page.goto(`${base}/404.html`)
  const dataUrl = await page.evaluate(
    async ({ counts, W, H, LO, HI, FLAG }) => {
      const layout = await import('/src/map/layout.js')
      layout.GREY_LO.splice(0, 3, ...LO)
      layout.GREY_HI.splice(0, 3, ...HI)
      Object.assign(layout.FLAG, FLAG)
      const canvas = document.createElement('canvas')
      canvas.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:99`
      document.body.append(canvas)
      const { createMap } = await import('/src/map/renderer.js')
      const map = await createMap(canvas, { url: '/data/milan-map.bin', counts, renderer: '2d', dpr: 2 })
      map.show(counts.length - 1)
      map.flush()
      return canvas.toDataURL('image/png')
    },
    { counts, W, H, LO, HI, FLAG },
  )
  const png = Buffer.from(dataUrl.split(',')[1], 'base64')
  for (const width of [960, 1720]) {
    await sharp(png).resize({ width, kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(path.join(out, `fig1-petrol-${width}.webp`))
  }
  console.log('fig1-petrol-960.webp, fig1-petrol-1720.webp')
})
