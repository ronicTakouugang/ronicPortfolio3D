// The geometry of Fig. 6 (islands/ShopSwarm.jsx): one swarm of dots per retailer, price on a log
// scale, and the figure's two direct labels. Plain functions, so the layout can be checked from Node.
//
// Each layout is drawn at its narrowest width, in CSS pixels: wide (names on the left, from a 600 px
// plot) and narrow (names above). A wider strip only stretches sideways and dots keep their size, so
// nothing placed here can collide at a larger width. Each row is as tall as its own swarm.

// w: the strip at the layout's narrowest; r: a result's radius; rHit: an M171 offer's radius;
// half: the least half-height of a row with results.
export const LAYOUTS = {
  wide: { w: 480, r: 3.3, rHit: 6, half: 20, min: 600 },
  narrow: { w: 280, r: 2.8, rHit: 5, half: 18 },
}
const EMPTY = 28 // the height of a row without results
const PAD = 3
const GAP = 0.6
export const layoutOf = (width) => (width >= LAYOUTS.wide.min ? 'wide' : 'narrow')
export const TICKS = [2, 5, 10, 20, 50, 100, 200, 500, 1000]
export const LABELLED = { wide: TICKS, narrow: [10, 100, 1000] }

// Share of the strip's width at a price: log scale from €1 to €2,000, 2% margin each side.
export const at = (p) => 0.02 + 0.96 * (Math.log10(Math.min(2000, Math.max(1, p))) / Math.log10(2000))

const f1 = (v) => Math.round(v * 10) / 10

// A direct label sits on the middle line, left of the cheapest M171 offer and right of the dearest.
// Its box is kept clear like a dot, so no label covers a result. chars: the label's length in
// characters, the longest of its languages; a 13 px semibold character is under 7.4 px wide.
const CHAR = 7.4
export const LINE = 15
function labelBox(kind, d, chars) {
  const g = d.rad + 4
  const lw = chars * CHAR
  const left = kind === 'lo' ? d.x - g - lw : d.x + g
  return { kind, anchor: kind === 'lo' ? 'end' : 'start', dx: kind === 'lo' ? -g : g, left, right: left + lw, top: d.y - LINE / 2, bottom: d.y + LINE / 2 }
}
// The distance from a point to a box, 0 inside it.
const toBox = (x, y, b) => Math.hypot(x - Math.min(Math.max(x, b.left), b.right), y - Math.min(Math.max(y, b.top), b.bottom))

// One row's dots around a middle line at y = 0: the M171 offers first, cheapest first, so they sit on
// the line, then the other results, cheapest first. Each goes at its price, as near the line as it can
// without touching a dot or a label already placed. labelled: index of an item -> 'lo' or 'hi'.
function swarm(items, { w, r, rHit }, labelled, chars) {
  const placed = []
  const boxes = []
  const out = new Array(items.length)
  const order = items.map((it, i) => i).sort((a, b) => items[b].hit - items[a].hit || items[a].price - items[b].price)
  const clear = (x, y, rad) => placed.every((q) => (q.x - x) ** 2 + (q.y - y) ** 2 >= (q.rad + rad + GAP) ** 2) && boxes.every((b) => toBox(x, y, b) >= rad + GAP)
  for (const i of order) {
    const it = items[i]
    const rad = it.hit ? rHit : r
    const x = at(it.price) * w
    let y = 0
    for (let off = 0; off < 300; off += 0.5) {
      const free = (off === 0 ? [0] : [-off, off]).find((c) => clear(x, c, rad))
      if (free !== undefined) {
        y = free
        break
      }
    }
    const d = { x, y, rad }
    placed.push(d)
    out[i] = d
    if (labelled.has(i)) boxes.push(labelBox(labelled.get(i), d, chars[labelled.get(i)]))
  }
  return { dots: out, boxes }
}

// The whole figure. results: [retailer, price or null, title, hit], see data/shopwise.js; chars: the
// length of the two labels, { lo, hi }. Per row: its name, its dots (row: the result; wide and narrow:
// { x, y, rad } in that layout) and its height in each layout. labels: the cheapest and the dearest
// M171 offer, the row they are in, and where each label goes in each layout ({ anchor, dx, top }: the
// label's start or end is dx pixels from its dot, its top `top` pixels from the strip's).
export function layoutFigure(results, retailers, chars) {
  const rows = retailers.map((name, i) => ({ name, i, dots: results.filter((r) => r[0] === i && r[1] !== null).map((row) => ({ row })), h: {} }))
  const hits = rows.flatMap((row) => row.dots.filter((d) => d.row[3])).sort((a, b) => a.row[1] - b.row[1])
  const ends = new Map([
    [hits[0], 'lo'],
    [hits[hits.length - 1], 'hi'],
  ])
  const labels = [...ends].map(([d, kind]) => ({ kind, d, i: d.row[0], place: {} }))
  for (const [k, l] of Object.entries(LAYOUTS)) {
    for (const row of rows) {
      const items = row.dots.map((d) => ({ price: d.row[1], hit: d.row[3] }))
      const labelled = new Map(row.dots.flatMap((d, j) => (ends.has(d) ? [[j, ends.get(d)]] : [])))
      const { dots, boxes } = swarm(items, l, labelled, chars)
      const extent = Math.max(0, ...dots.map((p) => Math.abs(p.y) + p.rad), ...boxes.map((b) => Math.max(-b.top, b.bottom)))
      const half = items.length ? Math.max(l.half, Math.ceil(extent + PAD)) : EMPTY / 2
      row.h[k] = 2 * half
      dots.forEach((p, j) => {
        row.dots[j][k] = { x: f1(p.x), y: f1(p.y + half), rad: p.rad }
      })
      for (const b of boxes) {
        const label = labels.find((x) => x.kind === b.kind)
        label.place[k] = { anchor: b.anchor, dx: f1(b.dx), top: f1(b.top + half), left: f1(b.left), right: f1(b.right) }
      }
    }
  }
  return { rows, hits, labels }
}
