// Zones flagged per day, 1 November 2013 to 1 January 2014: one bar per exported day and a hatched
// gap for 11 to 20 December, which is missing from the export. Static in the Milan case study; in
// Fig. 1 the strip is a slider (the HeroFigure island passes sliderProps and the selected day).
import { dates, counts } from '../data/milan.js'
import { ordinals } from '../lib/ordinals.jsx'

const DAY = 86400000
const slots = []
for (let t = Date.UTC(2013, 10, 1); t <= Date.UTC(2014, 0, 1); t += DAY) {
  const iso = new Date(t).toISOString().slice(0, 10)
  slots.push({ iso, day: dates.indexOf(iso) })
}
const max = Math.max(...counts)
const missing = slots.filter((s) => s.day < 0).length
const xmasSlot = slots.findIndex((s) => s.iso === '2013-12-25')
const decSlot = slots.findIndex((s) => s.iso === '2013-12-01')
const slotLeft = (i) => ((i + 0.5) / slots.length) * 100
const pct = (n, digits) => `${n.toFixed(digits)}%`

const LAST = dates.length - 1

// labels: ticks { nov, dec, jan }, missing, janNote and xmasNote (preformatted on the server).
export function Timeline({ labels, lang, interactive = false, selected = LAST, hovered = -1, sliderProps, domRef }) {
  const bars = []
  let gapDone = false
  for (const s of slots) {
    if (s.day < 0) {
      if (!gapDone) {
        bars.push(
          <span className="tl-gap" key="gap" style={{ flexGrow: missing }}>
            <span className="mono">{labels.missing}</span>
          </span>,
        )
        gapDone = true
      }
      continue
    }
    const c = counts[s.day]
    const h = c === 0 ? 0 : Math.max((c / max) * 100, 1.2)
    const cls = ['tl-day', c === 0 && 'is-zero', s.day === selected && 'is-on', s.day === hovered && 'is-hover', (s.iso === '2013-12-25' || s.day === LAST) && 'is-mark']
      .filter(Boolean)
      .join(' ')
    bars.push(
      <span className={cls} key={s.iso} data-i={s.day} style={{ '--h': pct(h, 2) }}>
        <i />
      </span>,
    )
  }
  const ticks = [
    [0, labels.ticks.nov],
    [decSlot, labels.ticks.dec],
    [slots.length - 1, labels.ticks.jan],
  ]
  const xmas = counts[slots[xmasSlot].day]
  return (
    <div
      className={`timeline${interactive ? '' : ' is-static'}`}
      ref={domRef}
      {...(interactive ? sliderProps : { 'aria-hidden': true })}
    >
      <span className="tl-note tl-note--jan" aria-hidden="true">
        {ordinals(labels.janNote, lang)}
      </span>
      <div className="tl-plot" aria-hidden="true">
        {bars}
        <span
          className="tl-note tl-note--xmas"
          style={{ left: pct(((xmasSlot + 1) / slots.length) * 100, 2), top: pct((1 - xmas / max) * 100, 1) }}
        >
          {ordinals(labels.xmasNote, lang)}
        </span>
      </div>
      <div className="tl-axis mono" aria-hidden="true">
        {ticks.map(([i, label], n) => (
          <span key={label} style={{ left: n === ticks.length - 1 ? '100%' : pct(slotLeft(i) - 0.8, 2) }}>
            {ordinals(label, lang)}
          </span>
        ))}
      </div>
    </div>
  )
}
