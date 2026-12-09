// Fig. 2, Toit & Trajet: one dot per commune, coloured by average commute, the 48 that pass both tests
// in vermilion. The map is an SVG that scales with its box; the dots are zero-length strokes with round
// caps that don't scale (vector-effect), so their size stays in CSS pixels at every width (site.css,
// .toit-map). Place names are HTML, so they keep their size too. Interaction: components/Plot.jsx.
import { useMemo } from 'react'
import { COMMUNES, H, IDF, POLES, W } from '../data/toit.js'
import { Plot } from '../components/Plot.jsx'
import { fillIn, fmtEur } from '../lib/text.js'

// Average commute in four steps, darker when nearer: under 45 minutes, 45 to 60 (60 included: it is
// the scenario's limit), 60 to 90, 90 or more. -1: no transit route.
const stepOf = (t) => (t === null ? -1 : t < 45 ? 0 : t <= 60 ? 1 : t < 90 ? 2 : 3)

// Row fields, see data/toit.js.
const NAME = 0
const DEP = 1
const X = 2
const Y = 3
const RENT = 4
const ENERGY = 5
const LEFT = 6
const MINUTES = 7
const OK = 8
const IN = 9

const dots = (rows) => rows.map((c) => `M${Math.round(c[X])} ${Math.round(c[Y])}h0`).join('')
const others = COMMUNES.filter((c) => !c[IN])
// Far first, so nearer dots sit on top.
const STEPS = [3, 2, 1, 0].map((k) => ({ k, d: dots(others.filter((c) => stepOf(c[MINUTES]) === k)) }))
const NO_ROUTE = dots(others.filter((c) => c[MINUTES] === null))
const THE48 = COMMUNES.filter((c) => c[IN]).sort((a, b) => b[LEFT] - a[LEFT])
const BIG = dots(THE48)

// Which of the two tests a commune fails: rent under a third of income, commute of an hour or less.
function verdict(c, v) {
  if (c[IN]) return v.in
  const noRoute = c[MINUTES] === null
  if (c[OK]) return noRoute ? v.farNoRoute : v.far
  if (!noRoute && c[MINUTES] <= 60) return v.rent
  return noRoute ? v.bothNoRoute : v.both
}

export default function ToitMap({ lang, t }) {
  // Records are built when first shown: the 48 for the keyboard, any commune under the pointer.
  const items = useMemo(() => {
    const eur = (n) => fmtEur(n, lang)
    const cache = new Map()
    const get = (c) => {
      if (!cache.has(c)) cache.set(c, make(c))
      return cache.get(c)
    }
    const make = (c) => {
      const rank = c[IN] ? THE48.indexOf(c) + 1 : 0
      const head = `${c[NAME]} (${c[DEP]})`
      const big = fillIn(c[ENERGY] === null ? t.tip.beforeEnergy : t.tip.left, { amount: eur(c[LEFT]) })
      const facts = [
        fillIn(t.tip.rent, { amount: eur(c[RENT]) }),
        c[ENERGY] === null ? t.tip.noEnergy : fillIn(t.tip.energy, { amount: eur(c[ENERGY]) }),
        c[MINUTES] === null ? t.tip.noRoute : fillIn(t.tip.minutes, { n: Math.round(c[MINUTES]) }),
      ].join(' · ')
      const said = verdict(c, t.tip.verdicts)
      const ranked = rank ? `${fillIn(t.tip.rank, { rank })} · ${said}` : said
      return {
        id: c[NAME] + c[DEP],
        c,
        big: Boolean(c[IN]),
        at: (box) => ({ x: (c[X] / W) * box.width, y: (c[Y] / H) * box.height }),
        text: `${head}. ${big}; ${facts}. ${ranked}.`,
        tip: (
          <>
            <b>{head}</b>
            <span className="big">{big}</span>
            <span>{facts}</span>
            <span className={`verdict${c[IN] ? ' yes' : ''}`}>{ranked}</span>
          </>
        ),
      }
    }
    return { keys: THE48.map(get), get }
  }, [lang, t])

  // The commune nearest the pointer, within 14 CSS pixels.
  const pick = (e, box) => {
    const k = W / box.width
    const mx = (e.clientX - box.left) * k
    const my = (e.clientY - box.top) * k
    let best = null
    let bestD = (14 * k) ** 2
    for (const c of COMMUNES) {
      const d = (c[X] - mx) ** 2 + (c[Y] - my) ** 2
      if (d < bestD) {
        bestD = d
        best = c
      }
    }
    return best && items.get(best)
  }

  return (
    <Plot label={t.label} keys={items.keys} pick={pick} className="toit-plot">
      {(shown) => (
        <>
          <svg className="toit-map" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            <path className="tm-idf" d={IDF} />
            <path className="tm-dot tm-none" d={NO_ROUTE} />
            <path className="tm-dot tm-none-hole" d={NO_ROUTE} />
            {STEPS.map(({ k, d }) => (
              <path key={k} className={`tm-dot tm-step${k}`} d={d} />
            ))}
            <path className="tm-dot tm-48-halo" d={BIG} />
            <path className="tm-dot tm-48" d={BIG} />
            {POLES.map(([x, y], i) => (
              <g key={i}>
                <path className="tm-dot tm-pole" d={`M${x} ${y}h0`} />
                <path className="tm-dot tm-pole-hole" d={`M${x} ${y}h0`} />
                <path className="tm-dot tm-pole-core" d={`M${x} ${y}h0`} />
              </g>
            ))}
          </svg>
          {POLES.map(([x, y], i) => (
            <span key={i} className={`tm-place tm-place--${i}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }} aria-hidden="true">
              {t.poles[i]}
            </span>
          ))}
          {shown && (
            <span
              className={`tm-ring${shown.big ? ' is-big' : ''}`}
              style={{ left: `${(shown.c[X] / W) * 100}%`, top: `${(shown.c[Y] / H) * 100}%` }}
              aria-hidden="true"
            />
          )}
        </>
      )}
    </Plot>
  )
}
