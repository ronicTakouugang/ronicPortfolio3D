// Favicon set from public/favicon.svg: favicon.ico (16 and 32 px, PNG inside), apple-touch-icon.png
// (180 px: full-bleed background, since iOS rounds the corners itself, with the monogram inset so it
// keeps a margin once rounded), icon-192.png and icon-512.png, and the web app manifest that lists them.
// Run: node scripts/assets/make-icons.mjs   (needs sharp: npm install --no-save sharp)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public')
const svg = fs.readFileSync(path.join(pub, 'favicon.svg'), 'utf8')
// Same artwork on a 40-unit canvas: the 32-unit tile's content sits 4 units in from each edge.
const padded = svg
  .replace('viewBox="0 0 32 32"', 'viewBox="-4 -4 40 40"')
  .replace(/<rect width="32" height="32" rx="[\d.]+"/, '<rect x="-4" y="-4" width="40" height="40"')

const png = (source, size) =>
  sharp(Buffer.from(source), { density: (72 * size) / 32 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer()

// ICO with PNG-compressed entries (supported by every current browser).
function ico(entries) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)
  const dir = Buffer.alloc(16 * entries.length)
  let offset = header.length + dir.length
  entries.forEach(({ size, data }, i) => {
    const o = i * 16
    dir.writeUInt8(size >= 256 ? 0 : size, o)
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1)
    dir.writeUInt16LE(1, o + 4)
    dir.writeUInt16LE(32, o + 6)
    dir.writeUInt32LE(data.length, o + 8)
    dir.writeUInt32LE(offset, o + 12)
    offset += data.length
  })
  return Buffer.concat([header, dir, ...entries.map((e) => e.data)])
}

const sizes = [16, 32]
const entries = await Promise.all(sizes.map(async (size) => ({ size, data: await png(svg, size) })))
fs.writeFileSync(path.join(pub, 'favicon.ico'), ico(entries))
fs.writeFileSync(path.join(pub, 'apple-touch-icon.png'), await png(padded, 180))
fs.writeFileSync(path.join(pub, 'icon-192.png'), await png(svg, 192))
fs.writeFileSync(path.join(pub, 'icon-512.png'), await png(svg, 512))
fs.writeFileSync(
  path.join(pub, 'site.webmanifest'),
  `${JSON.stringify(
    {
      name: 'Ronic Takougang',
      short_name: 'Ronic T.',
      start_url: '/',
      display: 'browser',
      background_color: '#F7F6F1',
      theme_color: '#F7F6F1',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`,
)
for (const f of ['favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest']) {
  console.log(`${f}: ${fs.statSync(path.join(pub, f)).size} B`)
}
