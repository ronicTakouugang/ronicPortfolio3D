// Loads public/data/milan-map.bin: 10,000 bytes of traffic (one per zone, 0-255), then the flagged
// zone indices as uint16 little-endian, day after day, in the order of `counts`.
import { NN } from './layout.js'

export async function loadMapData(url, counts) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  const bytes = new Uint8Array(await res.arrayBuffer())
  const total = counts.reduce((a, b) => a + b, 0)
  if (bytes.length !== NN + 2 * total) throw new Error(`${url}: expected ${NN + 2 * total} bytes, got ${bytes.length}`)
  const cells = new Uint16Array(total)
  for (let i = 0; i < total; i++) cells[i] = bytes[NN + 2 * i] | (bytes[NN + 2 * i + 1] << 8)
  const starts = []
  let acc = 0
  for (const n of counts) {
    starts.push(acc)
    acc += n
  }
  return { traffic: bytes.subarray(0, NN), cells, starts, counts }
}
