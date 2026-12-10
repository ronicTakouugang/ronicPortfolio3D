// The job market case study's figure: one square per job ad, one block per source; in vermilion, the ads whose
// description names the skill picked above the figure.
// The squares are SVG patterns, drawn at whole pixels so they stay sharp: each block comes in six
// widths (cell and columns below) and a container query in site.css shows the widest that fits.
// Interaction: components/Plot.jsx; the arrow keys go from source to source.
import { useMemo, useState } from 'react'
import { JOBS } from '../data/jobs.js'
import { Plot } from '../components/Plot.jsx'
import { fillIn, fmtNum, fmtPct, plural } from '../lib/text.js'

// cell: square plus gap, in CSS pixels; cols: squares per row. Widths 720, 600, 500, 380, 332, 280.
const SIZES = [
  { cell: 6, cols: 120 },
  { cell: 5, cols: 120 },
  { cell: 5, cols: 100 },
  { cell: 4, cols: 95 },
  { cell: 4, cols: 83 },
  { cell: 4, cols: 70 },
]
const CELLS = [...new Set(SIZES.map((s) => s.cell))]

// The squares of one block as rectangles of whole rows (or part of a row), in cells: the k ads that
// name the skill first, then the n - k others.
function runs(k, n, cols) {
  const out = []
  const add = (from, to, hit) => {
    let i = from
    while (i < to) {
      const x = i % cols
      const y = Math.floor(i / cols)
      if (x === 0 && to - i >= cols) {
        const rows = Math.floor((to - i) / cols)
        out.push({ x: 0, y, w: cols, h: rows, hit })
        i += rows * cols
      } else {
        const w = Math.min(cols - x, to - i)
        out.push({ x, y, w, h: 1, hit })
        i += w
      }
    }
  }
  add(0, k, true)
  add(k, n, false)
  return out
}

function Block({ k, n, size }) {
  const { cell, cols } = size
  const rows = Math.ceil(n / cols)
  return (
    <svg className={`wf-svg wf-svg--${cols * cell}`} width={cols * cell} height={rows * cell} aria-hidden="true" focusable="false">
      {runs(k, n, cols).map((r, i) => (
        <rect key={i} x={r.x * cell} y={r.y * cell} width={r.w * cell} height={r.h * cell} fill={`url(#wf${cell}${r.hit ? 'h' : 'o'})`} />
      ))}
    </svg>
  )
}

export default function JobWaffle({ lang, t }) {
  const [skill, setSkill] = useState(0)
  const [said, setSaid] = useState('')
  const s = JOBS.skills[skill]

  const items = useMemo(
    () =>
      JOBS.sources.map((src, i) => {
        const n = s.ads[i]
        const names = fillIn(t.names[plural(n, lang)], { n: fmtNum(n, lang), ads: fmtNum(src.ads, lang), skill: s.name })
        const pct = fmtPct((100 * n) / src.ads, lang)
        return {
          id: src.name,
          i,
          at: (box, el) => {
            const shown = [...el.querySelectorAll('.wf-block')[i].querySelectorAll('.wf-svg')].find((svg) => svg.getClientRects().length)
            const r = shown.getBoundingClientRect()
            return { x: r.left - box.left + Math.min(r.width, box.width) / 2, y: r.top - box.top + 6 }
          },
          text: `${src.name}: ${names} (${pct}). ${t.returns[src.name]}`,
          tip: (
            <>
              <b>{src.name}</b>
              <span className="big">{pct}</span>
              <span>{names}</span>
              <span>{t.returns[src.name]}</span>
            </>
          ),
          names,
          pct,
        }
      }),
    [s, lang, t],
  )
  const pick = (e) => {
    const block = e.target.closest?.('.wf-block')
    return block ? items[Number(block.dataset.i)] : null
  }
  // What a change of skill reads out: the three blocks' counts.
  const choose = (i) => {
    const next = JOBS.skills[i]
    setSkill(i)
    setSaid(
      `${next.name}: ${JOBS.sources
        .map((src, j) => `${src.name}, ${fmtPct((100 * next.ads[j]) / src.ads, lang)}`)
        .join('; ')}.`,
    )
  }

  return (
    <>
      <fieldset className="wf-pick">
        <legend>{t.picker}</legend>
        <div className="wf-chips">
          {JOBS.skills.map((x, i) => (
            <label key={x.name} className="chip">
              <input type="radio" name="wf-skill" value={x.name} checked={i === skill} onChange={() => choose(i)} />
              <span>{x.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <svg className="wf-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          {CELLS.flatMap((cell) =>
            ['h', 'o'].map((kind) => (
              <pattern key={cell + kind} id={`wf${cell}${kind}`} width={cell} height={cell} patternUnits="userSpaceOnUse">
                <rect width={cell - 1} height={cell - 1} className={kind === 'h' ? 'wf-hit' : 'wf-other'} />
              </pattern>
            )),
          )}
        </defs>
      </svg>
      <Plot label={t.label} keys={items} pick={pick} className="waffle">
        {(shown) =>
          JOBS.sources.map((src, i) => (
            <div key={src.name} className={`wf-block${shown && shown.i !== i ? ' is-dim' : ''}`} data-i={i}>
              <p className="wf-label">
                <b>{src.name}</b> <span>{items[i].names}</span> <span className="wf-pct">{items[i].pct}</span>
              </p>
              {SIZES.map((size) => (
                <Block key={size.cols * size.cell} k={s.ads[i]} n={src.ads} size={size} />
              ))}
              <p className="wf-note">{t.returns[src.name]}</p>
            </div>
          ))
        }
      </Plot>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </>
  )
}
