// Fig. 5, Stockz: AMZN's back-test in twelve small panels, one per 30-day window. In each, a dot per
// trading day (the close), the forecast line, a tick from forecast to close (that day's error) and the
// close on the forecast's day carried forward ("price won't move"). Each panel has its own price scale.
// The panels are SVGs that scale with the grid; strokes and dots keep their size in CSS pixels
// (vector-effect, site.css). Interaction: components/Plot.jsx; the arrow keys go from window to window.
import { useMemo } from 'react'
import { STOCKZ } from '../data/stockz.js'
import { Plot } from '../components/Plot.jsx'
import { fillIn, fmtDate, fmtPct } from '../lib/text.js'

const PW = 200
const PH = 116
const M = { l: 5, r: 5, t: 9, b: 9 }
const f1 = (v) => Math.round(v * 10) / 10

// One panel's marks, in its own viewBox.
function marks(w) {
  const d = w.days
  const vals = d.flatMap((r) => [r[1], r[2]]).concat(w.last)
  const lo = Math.min(...vals)
  const hi = Math.max(...vals)
  const pad = (hi - lo) * 0.06
  const x = (k) => f1(M.l + (k / (d.length - 1)) * (PW - M.l - M.r))
  const y = (v) => f1(M.t + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (PH - M.t - M.b))
  return {
    naive: `M${M.l} ${y(w.last)}H${PW - M.r}`,
    errors: d.map((r, k) => `M${x(k)} ${y(r[2])}V${y(r[1])}`).join(''),
    forecast: d.map((r, k) => `${k ? 'L' : 'M'}${x(k)} ${y(r[2])}`).join(''),
    closes: d.map((r, k) => `M${x(k)} ${y(r[1])}h0`).join(''),
  }
}
const MARKS = STOCKZ.windows.map(marks)

export default function StockzPanels({ lang, t }) {
  const items = useMemo(
    () =>
      STOCKZ.windows.map((w, i) => {
        const first = w.days[0][0]
        const last = w.days[w.days.length - 1][0]
        const withYear = i === 0 || first.slice(5, 7) === '01'
        const when = fmtDate(first, lang, { day: 'numeric', month: 'short', ...(withYear && { year: 'numeric' }) })
        const range = `${fmtDate(first, lang, { day: 'numeric', month: 'short' })} – ${fmtDate(last, lang, { day: 'numeric', month: 'short', year: 'numeric' })}`
        const p = fmtPct(w.prophet, lang, 2)
        const n = fmtPct(w.naive, lang, 2)
        const win = w.prophet < w.naive
        const closer = win ? t.tip.closer : t.tip.naiveCloser
        return {
          id: w.cutoff,
          i,
          when,
          p,
          n,
          win,
          at: (box, el) => {
            const r = el.querySelectorAll('.panel svg')[i].getBoundingClientRect()
            return { x: r.left - box.left + r.width / 2, y: r.top - box.top + 10 }
          },
          text: fillIn(t.tip.say, { i: i + 1, range, p, n, closer }),
          tip: (
            <>
              <b>{range}</b>
              <span className="big">{fillIn(t.tip.errors, { p, n })}</span>
              <span>{fillIn(t.tip.over, { days: w.days.length })}</span>
              <span className={`verdict${win ? ' yes' : ''}`}>{closer}</span>
            </>
          ),
        }
      }),
    [lang, t],
  )
  const pick = (e) => {
    const panel = e.target.closest?.('.panel')
    return panel ? items[Number(panel.dataset.i)] : null
  }

  return (
    <Plot label={t.label} keys={items} pick={pick} className="panels">
      {(shown) =>
        items.map((it, i) => (
          <div key={it.id} className={`panel${shown && shown.i !== i ? ' is-dim' : ''}`} data-i={i}>
            <p className="panel-h">
              <span className="panel-when">{it.when}</span>
              <span className="panel-errs">
                <span className={`pz-f${it.win ? ' is-low' : ''}`}>{it.p}</span>{' '}
                <span className={`pz-n${it.win ? '' : ' is-low'}`}>{it.n}</span>
              </span>
            </p>
            <svg viewBox={`0 0 ${PW} ${PH}`} aria-hidden="true" focusable="false">
              <rect className="pz-frame" x="0.5" y="0.5" width={PW - 1} height={PH - 1} />
              <path className="pz-naive" d={MARKS[i].naive} />
              <path className="pz-error" d={MARKS[i].errors} />
              <path className="pz-forecast" d={MARKS[i].forecast} />
              <path className="pz-close" d={MARKS[i].closes} />
            </svg>
          </div>
        ))
      }
    </Plot>
  )
}
