// Project card pictures: public/images/work/<id>-<width>.<ext>, 16:10 at 960 and 480 px, in AVIF and
// WebP. One rule for every project picture, the cards here and the "other projects" (make-shots.mjs):
// - an app: a 1280 × 800 capture of its main view, scaled down; a capture of another size is cut to
//   16:10 from its top left corner;
// - a chart or a dashboard wider than 16:10: all of it, fitted to the width and centred on its own
//   background (the colour of its top left pixel), so nothing is cut off.
// Run by hand: node scripts/assets/make-thumbs.mjs <id> <capture.png> [--fit] [--top=<px>]
//   --fit       the second case
//   --top=<px>  leave out the first <px> rows (a header) before anything else
import path from 'node:path'
import sharp from 'sharp'
import { root } from './browser.mjs'

const W = 960
const H = 600

const [id, src, ...flags] = process.argv.slice(2)
if (!id || !src) {
  console.error('usage: node scripts/assets/make-thumbs.mjs <id> <capture.png> [--fit] [--top=<px>]')
  process.exit(1)
}
const fit = flags.includes('--fit')
const top = Number(flags.find((f) => f.startsWith('--top='))?.slice('--top='.length) ?? 0)

let img = sharp(src)
if (top) {
  const { width, height } = await img.metadata()
  img = sharp(await img.extract({ left: 0, top, width, height: height - top }).toBuffer())
}

let frame
if (fit) {
  const corner = await img.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer()
  const background = { r: corner[0], g: corner[1], b: corner[2] }
  frame = await img.resize(W, H, { fit: 'contain', background }).flatten({ background }).png().toBuffer()
} else {
  frame = await img.resize(W, H, { fit: 'cover', position: 'left top' }).png().toBuffer()
}

const out = path.join(root, 'public/images/work')
for (const w of [W, W / 2]) {
  const pic = sharp(frame).resize(w, (w * H) / W)
  await pic.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(out, `${id}-${w}.avif`))
  await pic.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(out, `${id}-${w}.webp`))
}
console.log(`${id}: ${W} and ${W / 2} px`)
