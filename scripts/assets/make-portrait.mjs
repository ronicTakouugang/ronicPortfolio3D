// The About portrait, 4:5, at 400 and 800 px wide in AVIF and WebP
// (public/images/about/ronic-takougang-<width>.<ext>). The source photo stays out of the repository.
// Run by hand: node scripts/assets/make-portrait.mjs <photo>   (needs sharp: see browser.mjs)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

const source = process.argv[2]
if (!source) throw new Error('usage: node scripts/assets/make-portrait.mjs <photo>')
const out = path.join(root, 'public/images/about')
fs.mkdirSync(out, { recursive: true })
for (const w of [400, 800]) {
  // rotate() applies the camera's orientation; sharp drops the rest of the metadata.
  const img = sharp(source).rotate().resize(w, (w * 5) / 4, { fit: 'cover', position: 'attention' })
  await img.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(out, `ronic-takougang-${w}.avif`))
  await img.clone().webp({ quality: 80, effort: 6 }).toFile(path.join(out, `ronic-takougang-${w}.webp`))
}
for (const f of fs.readdirSync(out)) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024), 'KB')
