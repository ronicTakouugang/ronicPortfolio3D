// About: the tools, built from the five projects' stack lines (content/work): one row per tool, one
// column per project, a mark where the project uses it. A real table, so it reads row by row; the
// groups (content/site.js, about.tools) only order the rows.
import { site } from '../content/site.js'
import { work } from '../content/work/index.js'

// Stack entries that name the same tool.
const ALIAS = { 'PostgreSQL + PostGIS': 'PostgreSQL' }
const toolName = (x) => {
  const name = typeof x === 'string' ? x : x.name
  return ALIAS[name] ?? name
}
const USES = new Map()
for (const p of work) {
  for (const x of p.stack) {
    const name = toolName(x)
    if (!USES.has(name)) USES.set(name, new Set())
    USES.get(name).add(p.slug)
  }
}

export function ToolsGrid({ lang, labelledBy }) {
  const t = site[lang].about.tools
  const grouped = new Set(t.groups.flatMap((g) => g.tools))
  const missing = [...USES.keys()].filter((name) => !grouped.has(name))
  if (missing.length) throw new Error(`ToolsGrid: no group for ${missing.join(', ')}`)
  return (
    <table className="tools-grid" aria-labelledby={labelledBy}>
      <thead>
        <tr>
          <th scope="col" className="tg-tool">
            {t.tool}
          </th>
          {work.map((p) => (
            <th scope="col" key={p.slug} className="tg-col">
              <span>{t.columns[p.slug]}</span>
            </th>
          ))}
        </tr>
      </thead>
      {t.groups.map((g) => (
        <tbody key={g.label}>
          <tr className="tg-group">
            <th scope="colgroup" colSpan={work.length + 1}>
              {g.label}
            </th>
          </tr>
          {g.tools
            .filter((name) => USES.has(name))
            .map((name) => (
              <tr key={name}>
                <th scope="row" className="tg-tool">
                  {name}
                </th>
                {work.map((p) => (
                  <td key={p.slug}>
                    {USES.get(name).has(p.slug) && (
                      <>
                        <span className="tg-mark" aria-hidden="true" />
                        <span className="sr-only">{t.used}</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      ))}
    </table>
  )
}
