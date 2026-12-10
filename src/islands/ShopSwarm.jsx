// Fig. 6, ShopWise: every priced result of one search, one dot each, in a row per retailer; price on a
// log scale. The eight offers for the same mouse (Logitech M171) in vermilion.
// Each row is an SVG strip that stretches with the width (preserveAspectRatio none); dots are
// zero-length strokes with round caps that keep their size in CSS pixels (vector-effect, site.css).
// The layout, wide (names on the left) and narrow (names above), comes from lib/swarm.js; a container
// query shows one. Interaction: components/Plot.jsx; the arrow keys go through the eight M171 offers,
// cheapest first.
import { useMemo } from 'react'
import { PER_RETAILER, RESULTS, RETAILERS } from '../data/shopwise.js'
import { Plot } from '../components/Plot.jsx'
import { LABELLED, LAYOUTS, TICKS, at, layoutFigure, layoutOf } from '../lib/swarm.js'
import { fillIn, fmtEur, plural } from '../lib/text.js'

const f1 = (v) => Math.round(v * 10) / 10

// The two direct labels: the cheapest M171 offer's price, and the dearest's. Their length, in either
// language, sets the room kept for them in the swarm.
const HIT_PRICES = RESULTS.filter((r) => r[3]).map((r) => r[1])
const LABEL = {
  lo: (lang) => fmtEur(Math.min(...HIT_PRICES), lang, 2),
  hi: (lang) => `M171 ${fmtEur(Math.max(...HIT_PRICES), lang, 2)}`,
}
const CHARS = Object.fromEntries(Object.entries(LABEL).map(([k, text]) => [k, Math.max(text('en').length, text('fr').length)]))
const { rows: ROWS, hits: HITS, labels: LABELS } = layoutFigure(RESULTS, RETAILERS, CHARS)

const path = (dots, k) => dots.map((d) => `M${d[k].x} ${d[k].y}h0`).join('')
const PATHS = ROWS.map((row) =>
  Object.fromEntries(
    Object.keys(LAYOUTS).map((k) => [
      k,
      { rest: path(row.dots.filter((d) => !d.row[3]), k), hits: path(row.dots.filter((d) => d.row[3]), k) },
    ]),
  ),
)
const pct = (x, k) => `${f1((x / LAYOUTS[k].w) * 100)}%`

export default function ShopSwarm({ lang, t }) {
  const items = useMemo(() => {
    const cache = new Map()
    const make = (d) => {
      const i = d.row[0]
      const price = fmtEur(d.row[1], lang, 2)
      const name = RETAILERS[i]
      return {
        id: `${i}-${d.row[1]}-${d.row[2]}`,
        d,
        i,
        at: (box, el) => {
          const k = layoutOf(box.width)
          const r = el.querySelectorAll('.sw-strip')[i].getBoundingClientRect()
          return { x: r.left - box.left + (d[k].x / LAYOUTS[k].w) * r.width, y: r.top - box.top + d[k].y }
        },
        text: `${name}: ${d.row[2]}, ${price}.${d.row[3] ? ` ${t.hit}.` : ''}`,
        tip: (
          <>
            <b>{name}</b>
            <span className="big">{price}</span>
            <span>{d.row[2]}</span>
            {d.row[3] ? <span className="verdict yes">{t.hit}</span> : null}
          </>
        ),
      }
    }
    const get = (d) => {
      if (!cache.has(d)) cache.set(d, make(d))
      return cache.get(d)
    }
    return { keys: HITS.map(get), get }
  }, [lang, t])

  // The dot nearest the pointer in the row it is over, within 12 CSS pixels.
  const pick = (e, box) => {
    const strip = e.target.closest?.('.sw-strip')
    if (!strip) return null
    const row = ROWS[Number(strip.dataset.i)]
    const k = layoutOf(box.width)
    const r = strip.getBoundingClientRect()
    const scale = r.width / LAYOUTS[k].w
    const mx = e.clientX - r.left
    const my = e.clientY - r.top
    let best = null
    let bestD = 12 ** 2
    for (const d of row.dots) {
      const dd = (d[k].x * scale - mx) ** 2 + (d[k].y - my) ** 2
      if (dd < bestD) {
        bestD = dd
        best = d
      }
    }
    return best && items.get(best)
  }

  // "32 results, 8 unpriced": each phrase kept on one line.
  const note = (row) => {
    const n = PER_RETAILER[row.i]
    if (!n) return <span className="sw-n">{t.none}</span>
    const unpriced = n - row.dots.length
    const results = fillIn(t.results[plural(n, lang)], { n })
    return unpriced ? (
      <>
        <span className="sw-n">{results},</span> <span className="sw-n">{fillIn(t.unpriced, { n: unpriced })}</span>
      </>
    ) : (
      <span className="sw-n">{results}</span>
    )
  }

  return (
    <Plot label={t.label} keys={items.keys} pick={pick} className="swarm">
      {(shown) => (
        <>
          {ROWS.map((row) => (
            <div key={row.name} className="sw-row">
              <p className="sw-label">
                <b>{row.name}</b> {note(row)}
              </p>
              <div className="sw-strip" data-i={row.i}>
                {Object.entries(LAYOUTS).map(([k, l]) => (
                  <svg
                    key={k}
                    className={`sw-svg sw-for--${k}`}
                    viewBox={`0 0 ${l.w} ${row.h[k]}`}
                    preserveAspectRatio="none"
                    style={{ height: `${row.h[k]}px` }}
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path className="sw-grid" d={TICKS.map((v) => `M${f1(at(v) * l.w)} 2V${row.h[k] - 2}`).join('')} />
                    <path className="sw-dot" d={PATHS[row.i][k].rest} />
                    <path className="sw-hit-halo" d={PATHS[row.i][k].hits} />
                    <path className="sw-hit" d={PATHS[row.i][k].hits} />
                  </svg>
                ))}
                {LABELS.filter((label) => label.i === row.i).flatMap((label) =>
                  Object.entries(label.place).map(([k, p]) => (
                    <span
                      key={label.kind + k}
                      className={`sw-direct sw-direct--${p.anchor} sw-for--${k}`}
                      style={{ left: `calc(${pct(label.d[k].x, k)} ${p.dx < 0 ? '-' : '+'} ${Math.abs(p.dx)}px)`, top: `${p.top}px` }}
                      aria-hidden="true"
                    >
                      {LABEL[label.kind](lang)}
                    </span>
                  )),
                )}
                {shown?.i === row.i &&
                  Object.keys(LAYOUTS).map((k) => (
                    <span
                      key={k}
                      className={`sw-ring sw-for--${k}${shown.d.row[3] ? ' is-big' : ''}`}
                      style={{ left: pct(shown.d[k].x, k), top: `${shown.d[k].y}px` }}
                      aria-hidden="true"
                    />
                  ))}
              </div>
            </div>
          ))}
          <div className="sw-row sw-row--axis" aria-hidden="true">
            <span className="sw-label" />
            <div className="sw-axis">
              {TICKS.map((v) => (
                <span key={v} className={`sw-tick${LABELLED.narrow.includes(v) ? '' : ' sw-for--wide'}`} style={{ left: `${f1(at(v) * 100)}%` }}>
                  {fmtEur(v, lang, 0)}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </Plot>
  )
}
