// The numbers behind the Fig. 1 timeline: one row per exported day.
import { dates, counts } from '../data/milan.js'
import { fmtDate, fmtNum } from '../lib/text.js'
import { ordinals } from '../lib/ordinals.jsx'

export function MilanTable({ lang, toggle, caption, head, className = '' }) {
  return (
    <details className={`data-toggle${className ? ` ${className}` : ''}`}>
      <summary>{toggle}</summary>
      <div className="table-wrap">
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{head[0]}</th>
              <th scope="col" className="num">
                {head[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {dates.map((iso, i) => (
              <tr key={iso}>
                <th scope="row">{ordinals(fmtDate(iso, lang, { day: 'numeric', month: 'short', year: 'numeric' }), lang)}</th>
                <td className="num">{fmtNum(counts[i], lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
