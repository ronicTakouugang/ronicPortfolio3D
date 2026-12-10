// The tools of the five projects, from their full stack lines (content/work): for each tool, the
// projects that use it and its note, if it has one. Shared by the About section and the JSON-LD.
import { work } from '../content/work/index.js'

// Stack entries that hold two tools, and entries that are the same tool under another name.
const SPLIT = { 'PostgreSQL + PostGIS': ['PostgreSQL', 'PostGIS'] }
const ALIAS = { 'Docker Compose': 'Docker' }
export const toolName = (x) => (typeof x === 'string' ? x : x.name)

export const TOOLS = new Map()
for (const p of work) {
  for (const x of p.stack) {
    for (const raw of SPLIT[toolName(x)] ?? [toolName(x)]) {
      const name = ALIAS[raw] ?? raw
      if (!TOOLS.has(name)) TOOLS.set(name, { projects: new Set(), note: x.note })
      TOOLS.get(name).projects.add(p.slug)
    }
  }
}

// What each tool does, data-engineering roles first. Every tool of a stack line has exactly one
// role: the build stops if one is missing or listed but unused, so About can't drift from the work.
export const ROLES = [
  ['collect', ['requests', 'curl_cffi', 'BeautifulSoup', 'yfinance']],
  ['orchestrate', ['Airflow', 'dbt', 'APScheduler', 'Inngest']],
  ['store', ['PostgreSQL', 'PostGIS', 'SQLite', 'MongoDB']],
  ['process', ['pandas', 'Polars', 'NumPy', 'geopandas', 'r5py', 'rapidfuzz']],
  ['ship', ['pytest', 'GitHub Actions', 'Docker', 'Render']],
  ['serve', ['FastAPI', 'Flask', 'Next.js', 'React', 'Angular 19', 'PrimeNG', 'Streamlit', 'Firebase Auth']],
  ['models', ['Prophet', 'FinBERT', 'Gemini']],
  ['viz', ['Tableau', 'deck.gl', 'MapLibre', 'Folium', 'matplotlib']],
  ['languages', ['Python', 'SQL', 'TypeScript']],
]
const placed = ROLES.flatMap(([, names]) => names)
const unplaced = [...TOOLS.keys()].filter((n) => !placed.includes(n))
const unused = placed.filter((n) => !TOOLS.has(n))
if (unplaced.length || unused.length) {
  throw new Error(`lib/tools.js: tools without a role: [${unplaced}]; roles naming unused tools: [${unused}]`)
}
