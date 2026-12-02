// Architecture figure: a lineage diagram from the data sources to what people use. An SVG when the
// figure is at least 880 px wide, a list of stages otherwise; the list is also offered as text under
// the SVG. Stage columns and rows come from the case study's `lineage` block.
import { site } from '../content/site.js'
import { Inline } from '../lib/inline.jsx'
import { loc, plain } from '../lib/text.js'

const COL_W = 220
const GUTTER = 40
const NODE_W = COL_W - GUTTER
const HEAD_H = 40
const LABEL_MAX = 22
const SUB_MAX = 24
const LABEL_LINE = 16
const SUB_LINE = 14

function wrapWords(str, max) {
  const lines = []
  let line = ''
  for (const word of String(str).split(' ')) {
    if (!line) line = word
    else if (`${line} ${word}`.length <= max) line += ` ${word}`
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

function StageList({ stages, nodes, edges, byId, feedsLabel }) {
  const feeds = (n) => edges.filter(([a]) => a === n.id).map(([, b]) => byId[b].label)
  return (
    <ol className="stage-list" role="list">
      {stages.map((stage, i) => (
        <li key={stage}>
          <p className="stage-name mono">{stage}</p>
          <ul role="list">
            {nodes
              .filter((n) => n.stage === i)
              .sort((a, b) => a.row - b.row)
              .map((n) => {
                const f = feeds(n)
                return (
                  <li key={n.id}>
                    <span className={`node${n.status === 'progress' ? ' is-progress' : ''}`}>{n.label}</span>
                    {n.sub && <span className="sub"> {n.sub}</span>}
                    {f.length > 0 && (
                      <span className="feeds">
                        → {feedsLabel} {f.join(', ')}
                      </span>
                    )}
                  </li>
                )
              })}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export function Lineage({ project, lang, figNo }) {
  const L = project.lineage
  const t = site[lang].caseStudy
  const stages = L.stages[lang]
  const nodes = L.nodes.map((n) => {
    const label = loc(n.label, lang)
    const sub = n.sub ? loc(n.sub, lang) : ''
    return { ...n, label, sub, lLines: wrapWords(label, LABEL_MAX), sLines: sub ? wrapWords(sub, SUB_MAX) : [] }
  })
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  for (const [a, b] of L.edges) if (!byId[a] || !byId[b]) throw new Error(`${project.slug}: unknown edge ${a} → ${b}`)

  const blockH = (n) => n.lLines.length * LABEL_LINE + n.sLines.length * SUB_LINE
  const boxH = Math.max(48, Math.max(...nodes.map(blockH)) + 18)
  const rowH = boxH + 16
  const rows = Math.max(...nodes.map((n) => n.row)) + 1
  const W = stages.length * COL_W - GUTTER
  const H = HEAD_H + rows * rowH - 16 + 2
  const X = (n) => n.stage * COL_W
  const Y = (n) => HEAD_H + n.row * rowH
  const progress = new Set(nodes.filter((n) => n.status === 'progress').map((n) => n.id))
  const marker = `arr-${project.slug}`

  const edgePath = (s, e) => {
    if (s.stage === e.stage) {
      const x = X(s) + NODE_W / 2
      return e.row > s.row ? `M${x} ${Y(s) + boxH}V${Y(e) - 1}` : `M${x} ${Y(s)}V${Y(e) + boxH + 1}`
    }
    const sx = X(s) + NODE_W
    const sy = Y(s) + boxH / 2
    const ex = X(e) - 1
    const ey = Y(e) + boxH / 2
    const mx = X(e) - GUTTER / 2
    if (sy === ey) return `M${sx} ${sy}H${ex}`
    const r = Math.min(6, Math.abs(ey - sy) / 2)
    const dir = ey > sy ? 1 : -1
    return `M${sx} ${sy}H${mx - r}Q${mx} ${sy} ${mx} ${sy + dir * r}V${ey - dir * r}Q${mx} ${ey} ${mx + r} ${ey}H${ex}`
  }

  const list = <StageList stages={stages} nodes={nodes} edges={L.edges} byId={byId} feedsLabel={t.feeds} />

  return (
    <figure className="fig lineage">
      <div className="lineage-svg">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          style={{ maxWidth: `${W}px` }}
          role="img"
          aria-label={`${plain(project[lang].title)}: ${t.diagramLabel}`}
        >
          <defs>
            <marker id={marker} viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path className="ln-arrow" d="M0 0.5L8 4L0 7.5z" />
            </marker>
          </defs>
          {stages.map((s, i) => (
            <g key={s}>
              <text className="ln-stage" x={i * COL_W} y="14">
                {s}
              </text>
              <line className="ln-lane" x1={i * COL_W} y1="24" x2={i * COL_W + NODE_W} y2="24" />
            </g>
          ))}
          {L.edges.map(([a, b]) => (
            <path
              key={`${a}-${b}`}
              className={`ln-edge${progress.has(a) || progress.has(b) ? ' is-progress' : ''}`}
              d={edgePath(byId[a], byId[b])}
              markerEnd={`url(#${marker})`}
            />
          ))}
          {nodes.map((n) => {
            const x = X(n)
            const y = Y(n)
            const cls = ['ln-box', n.status === 'progress' && 'is-progress', n.stage === 0 && 'is-source'].filter(Boolean).join(' ')
            let ty = y + (boxH - blockH(n)) / 2 + 12
            const lines = []
            n.lLines.forEach((l, i) => {
              lines.push(
                <text key={`l${i}`} className="ln-label" x={x + 12} y={ty}>
                  {l}
                </text>,
              )
              ty += LABEL_LINE
            })
            ty -= 1
            n.sLines.forEach((l, i) => {
              lines.push(
                <text key={`s${i}`} className="ln-sub" x={x + 12} y={ty}>
                  {l}
                </text>,
              )
              ty += SUB_LINE
            })
            return (
              <g key={n.id}>
                <rect className={cls} x={x + 0.5} y={y + 0.5} width={NODE_W - 1} height={boxH - 1} rx="2" />
                {lines}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="lineage-list">{list}</div>
      <figcaption>
        <span className="fig-n">{'Fig. '}{figNo}</span>
        <Inline text={project[lang].architecture.caption} lang={lang} />
      </figcaption>
      <ul className="lineage-legend mono" role="list">
        <li>
          <span className="key-box key-box--source" aria-hidden="true" />
          {t.legendSource}
        </li>
        <li>
          <span className="key-box" aria-hidden="true" />
          {t.legendStep}
        </li>
        {progress.size > 0 && (
          <li>
            <span className="key-box key-box--progress" aria-hidden="true" />
            {t.inProgress}
          </li>
        )}
      </ul>
      <details className="diagram-text lineage-details">
        <summary>{t.diagramText}</summary>
        {list}
      </details>
    </figure>
  )
}
