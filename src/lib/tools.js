// The tools of the five projects, from their stack lines (content/work): for each tool, the projects
// that use it, in the order the tools first appear. Shared by the About section and the JSON-LD.
import { work } from '../content/work/index.js'

// Stack entries that are the same tool under another name, for counting.
const ALIAS = { 'PostgreSQL + PostGIS': 'PostgreSQL', 'Docker Compose': 'Docker' }
export const toolName = (x) => (typeof x === 'string' ? x : x.name)

export const TOOLS = new Map()
for (const p of work) {
  for (const x of p.stack) {
    const name = ALIAS[toolName(x)] ?? toolName(x)
    if (!TOOLS.has(name)) TOOLS.set(name, new Set())
    TOOLS.get(name).add(p.slug)
  }
}
