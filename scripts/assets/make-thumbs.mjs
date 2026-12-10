// Framed screenshots: public/images/work/<id>-<width>.<ext>, 16:10 at 960 and 480 px, in AVIF and
// WebP. They were the project cards' pictures; the two that show something no other figure shows
// (Milan's z-scores, Toit & Trajet's grid view) are now in their case studies. One treatment:
// - the part of the capture that carries the project (--crop) is shown as a window on the same mat,
//   the site's --surface-2, 40 px from the top and the sides at 960 px, running off the bottom edge;
// - the window has a 1 px edge in the site's hairline colour (--line); the CSS adds the card's frame;
// - the crop is scaled to the window's width. A crop shorter than the window is placed at its top (or
//   in its middle with --center, for a chart), and the rest of the window takes the capture's own
//   background: the colour of the crop's bottom left pixel, or --bg.
// Run by hand: node scripts/assets/make-thumbs.mjs <id> <capture.png> [--crop=x,y,w,h] [--center] [--bg=#rrggbb]
// The crops used are listed in docs/redesign/README.md ("Project images").
import path from 'node:path'
import sharp from 'sharp'
import { root } from './browser.mjs'

const W = 960
const H = 600
const MARGIN = 40
const MAT = '#E8E8E2' // --surface-2
const EDGE = '#D5D5CE' // --line
const WIN_W = W - 2 * MARGIN
const WIN_H = H - MARGIN

const [id, src, ...flags] = process.argv.slice(2)
if (!id || !src) {
  console.error('usage: node scripts/assets/make-thumbs.mjs <id> <capture.png> [--crop=x,y,w,h] [--center] [--bg=#rrggbb]')
  process.exit(1)
}
const flag = (name) => flags.find((f) => f.startsWith(`--${name}=`))?.slice(name.length + 3)
const center = flags.includes('--center')

const meta = await sharp(src).metadata()
const [left, top, width, height] = (flag('crop') ?? `0,0,${meta.width},${meta.height}`).split(',').map(Number)
const crop = sharp(src).flatten({ background: '#ffffff' }).extract({ left, top, width, height })

let background = flag('bg')
if (!background) {
  const px = await crop.clone().extract({ left: 0, top: height - 1, width: 1, height: 1 }).raw().toBuffer()
  background = `#${[...px.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

// The crop at the window's width; cut at the window's height if it is taller.
const scaled = await crop.resize({ width: WIN_W }).png().toBuffer()
const scaledH = (await sharp(scaled).metadata()).height
const shown = scaledH > WIN_H ? await sharp(scaled).extract({ left: 0, top: 0, width: WIN_W, height: WIN_H }).toBuffer() : scaled
const offset = scaledH >= WIN_H ? 0 : center ? Math.round((WIN_H - scaledH) / 2) : 0

const windowPic = await sharp({ create: { width: WIN_W, height: WIN_H, channels: 3, background } })
  .composite([{ input: shown, left: 0, top: offset }])
  .png()
  .toBuffer()
const edge = await sharp({ create: { width: WIN_W + 2, height: WIN_H + 1, channels: 3, background: EDGE } }).png().toBuffer()
const frame = await sharp({ create: { width: W, height: H, channels: 3, background: MAT } })
  .composite([
    { input: edge, left: MARGIN - 1, top: MARGIN - 1 },
    { input: windowPic, left: MARGIN, top: MARGIN },
  ])
  .png()
  .toBuffer()

const out = path.join(root, 'public/images/work')
for (const w of [W, W / 2]) {
  const pic = sharp(frame).resize(w, (w * H) / W)
  await pic.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(out, `${id}-${w}.avif`))
  await pic.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(out, `${id}-${w}.webp`))
}
console.log(`${id}: ${W} and ${W / 2} px, crop ${left},${top},${width},${height} at ${(WIN_W / width).toFixed(2)}, window ${background}`)
