// The numbers behind a figure: a table in a <details>, the text fallback of Fig. 2 to 5.
// head: [{ label, num }], num for a numeric column; rows: arrays of cells, the first one the row header.
export function DataTable({ toggle, caption, head, rows }) {
  return (
    <details className="data-toggle data-toggle--fig">
      <summary>{toggle}</summary>
      <div className="table-wrap">
        <table className="data-table fig-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h.label} scope="col" className={h.num ? 'num' : undefined}>
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className={head[j].num ? 'num' : undefined}>
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
