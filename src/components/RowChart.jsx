// Row charts drawn at build time, with no script: one row per record, a label, a track and a value.
// Fig. 3 (Milan: a dot per detection setting), Fig. 4 (the job market: a bar per skill) and Fig. 7
// (experience: a span per job or course of study on a time axis) share them. Marks are positioned in
// percent of the track, so the chart follows its column at every width. The labels and values are
// text in the page; the marks and the axis are decoration for screen readers, which get the same
// numbers from each figure's table.

// ticks: [{ at: 0..1, label, minor, sparse }] (a minor tick's label is hidden below 600 px, a sparse one's below 480); rows: [{ key, label, sub, value, mark, className }].
// mark: { kind: 'dot' | 'bar' | 'span', x0, x1, x }, positions from 0 to 1.
export function RowChart({ rows, ticks = [], axisLabel, axisNote, now, className = '' }) {
  const grid = ticks.map((t) => (
    <span key={t.at} className="rc-grid" style={{ left: pct(t.at) }} aria-hidden="true" />
  ))
  return (
    <div className={`rc ${className}`}>
      <ol className="rc-rows" role="list">
        {rows.map((r) =>
          r.group ? (
            <li key={r.key} className="rc-group">
              {r.group}
            </li>
          ) : (
            <li key={r.key} className={`rc-row${r.className ? ` ${r.className}` : ''}`}>
              <span className="rc-label">
                {r.label}
                {r.sub && <> <span className="rc-sub">{r.sub}</span></>}
              </span>
              <span className="rc-track" aria-hidden="true">
                {grid}
                {now && <span className="rc-now" style={{ left: pct(now.at) }} />}
                <Mark {...r.mark} />
              </span>
              {r.value != null && <span className="rc-val">{r.value}</span>}
            </li>
          ),
        )}
      </ol>
      {(ticks.length > 0 || axisLabel) && (
        <div className="rc-axis" aria-hidden="true">
          <span className="rc-axis-title">
            {axisLabel}
            {axisNote && <span className="rc-sub">{axisNote}</span>}
          </span>
          <span className="rc-ticks">
            {ticks.map((t) => (
              <span key={t.at} className={`rc-tick${t.at >= 1 ? ' is-end' : t.at <= 0 ? ' is-start' : ''}${t.minor ? ' is-minor' : ''}${t.sparse ? ' is-sparse' : ''}`} style={{ left: pct(t.at) }}>
                {t.label}
              </span>
            ))}
            {now && (
              <span className="rc-tick rc-tick--now" style={{ left: pct(now.at) }}>
                {now.label}
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  )
}

const pct = (v) => `${(Math.max(0, Math.min(1, v)) * 100).toFixed(3)}%`

function Mark({ kind, x0 = 0, x1 = 0, x = 0, open = false }) {
  if (kind === 'dot') return <i className="rc-dot" style={{ left: pct(x) }} />
  if (kind === 'bar') return <i className="rc-bar" style={{ width: pct(x1) }} />
  return <i className={`rc-span${open ? ' is-open' : ''}`} style={{ left: pct(x0), width: pct(x1 - x0) }} />
}
