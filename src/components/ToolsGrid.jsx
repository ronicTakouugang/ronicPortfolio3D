// About: every tool of the five projects (lib/tools.js), grouped by what it does, data-engineering
// roles first. Each tool says where it is used: the project's short name, or how many projects.
// Nothing is listed that no project uses, and no tool of a stack line is left out.
import { site } from '../content/site.js'
import { work } from '../content/work/index.js'
import { ROLES, TOOLS } from '../lib/tools.js'
import { fillIn, loc } from '../lib/text.js'

export function ToolsGrid({ lang }) {
  const t = site[lang].about.tools
  const where = ({ projects, note }) => {
    const used =
      projects.size > 2
        ? fillIn(projects.size === work.length ? t.all : t.count, { n: projects.size })
        : work.filter((p) => projects.has(p.slug)).map((p) => t.short[p.slug]).join(', ')
    return note ? `${loc(note, lang)} · ${used}` : used
  }
  return (
    <div className="about-tools">
      <p className="tools-intro">{t.intro}</p>
      <dl className="tools-roles">
        {ROLES.map(([role, names]) => (
          <div key={role}>
            <dt>{t.roles[role]}</dt>
            <dd>
              <ul>
                {[...names]
                  .sort((a, b) => TOOLS.get(b).projects.size - TOOLS.get(a).projects.size)
                  .map((name) => (
                    <li key={name}>
                      {name} <span className="tools-where">({where(TOOLS.get(name))})</span>
                    </li>
                  ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
