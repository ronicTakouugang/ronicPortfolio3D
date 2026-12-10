// About: the tools, from the five projects' stack lines (lib/tools.js). Those two projects or more
// share sit in a small table, one column per project and a mark where the project uses the tool;
// the others follow as one line per project. Nothing is listed that no project uses.
import { site } from '../content/site.js'
import { work } from '../content/work/index.js'
import { TOOLS, toolName } from '../lib/tools.js'
import { loc } from '../lib/text.js'

export function ToolsGrid({ lang, labelledBy }) {
  const t = site[lang].about.tools
  const shared = [...TOOLS].filter(([, used]) => used.size > 1).sort((a, b) => b[1].size - a[1].size)
  const isShared = new Set(shared.map(([name]) => name))
  // Each project's own tools, under the names its stack line gives them.
  const single = work
    .map((p) => [p, p.stack.map(toolName).filter((n) => !isShared.has(n) && TOOLS.has(n) && TOOLS.get(n).size === 1)])
    .filter(([, names]) => names.length)
  return (
    <div className="tools">
      <table className="tools-grid" aria-labelledby={labelledBy}>
        <caption className="tools-cap">{t.shared}</caption>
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
        <tbody>
          {shared.map(([name, used]) => (
            <tr key={name}>
              <th scope="row" className="tg-tool">
                {name}
              </th>
              {work.map((p) => (
                <td key={p.slug}>
                  {used.has(p.slug) && (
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
      </table>
      <div className="tools-single">
        <p className="tools-cap">{t.single}</p>
        <dl>
          {single.map(([p, names]) => (
            <div key={p.slug}>
              <dt>{t.columns[p.slug] ?? loc(p[lang].title, lang)}</dt>
              <dd>{names.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
