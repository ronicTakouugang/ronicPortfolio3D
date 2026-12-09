// Text helpers shared by the server render and the islands.

const NBSP = ' '
const NNBSP = ' '

// Typography on plain text. French: narrow no-break spaces in numbers and before ; ? ! %, no-break
// spaces before : and inside « ». Both languages: a no-break space between a number and its unit.
export function typo(s, lang) {
  let t = String(s)
  if (lang === 'fr') {
    t = t.replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    t = t.replace(/(\d) %/g, `$1${NNBSP}%`)
    t = t.replace(/ ([;?!])/g, `${NNBSP}$1`)
    t = t.replace(/ :/g, `${NBSP}:`)
    t = t.replace(/« /g, `«${NBSP}`).replace(/ »/g, `${NBSP}»`)
    t = t.replace(/(\d) (?=(?:millions?|€|Mo|Go|Ko|km\/h|km|min|ms|h|s|M\+?|m²|ans)(?![\p{L}\d]))/gu, `$1${NBSP}`)
  } else {
    t = t.replace(/(\d) (?=(?:million|M\+?|K|MB|GB|KB|km\/h|km|min|h|s|ms|%|m²)(?![\p{L}\d]))/gu, `$1${NBSP}`)
  }
  return t
}

export const locale = (lang) => (lang === 'fr' ? 'fr-FR' : 'en-GB')
export const loc = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)

export const fmtNum = (n, lang) => new Intl.NumberFormat(locale(lang)).format(n)
// Euros and percentages the way each language writes them: €1,331 and 26.8% in English, 1 331 € and
// 26,8 % in French. fmtPct takes a percentage (26.8), not a ratio.
export const fmtEur = (n, lang, digits = 0) =>
  new Intl.NumberFormat(locale(lang), { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
export const fmtPct = (n, lang, digits = 1) =>
  new Intl.NumberFormat(locale(lang), { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n / 100)
// Fills {name} slots in a content string.
export const fillIn = (template, values) => String(template).replace(/\{(\w+)\}/g, (slot, k) => (k in values ? values[k] : slot))

// A stack entry: a name, or { name, note: { en, fr } } for one that needs a word of context,
// shown as "FinBERT (local only)". Keywords use the bare name.
export const stackName = (item) => (typeof item === 'string' ? item : item.name)
export const stackLabel = (item, lang) => (typeof item === 'string' ? item : `${item.name} (${loc(item.note, lang)})`)

export const isExternal = (href) => /^https?:/.test(String(href))

// Plural form for a count: 'one' or 'other' (French treats 0 and 1 as singular).
const pluralRules = {}
export function plural(n, lang) {
  pluralRules[lang] ??= new Intl.PluralRules(locale(lang))
  return pluralRules[lang].select(n) === 'one' ? 'one' : 'other'
}

export function fmtDate(iso, lang, opts) {
  const s = new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', ...opts }).format(new Date(`${iso}T00:00:00Z`))
  return lang === 'fr' ? s.replace(/^1 /, '1er ') : s
}

// TODO(Ronic) marks: shown in development and preview builds, left out of production builds.
const TODO_RE = /\s*\[TODO\(Ronic\):[^\]]*\]/g
let todosVisible = true
export const setShowTodos = (value) => {
  todosVisible = Boolean(value)
}
export const showTodos = () => todosVisible
export const stripTodos = (s) => String(s ?? '').replace(TODO_RE, '').trim()

// Whether a content string has anything to show once TODO marks are taken into account.
export const visible = (s) => s != null && s !== '' && (todosVisible || stripTodos(s) !== '')

// Plain text for titles and meta tags: no TODO marks, no inline markup.
export const plain = (s) =>
  stripTodos(s)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')

// True when at least one item of a list survives TODO stripping.
export const hasContent = (list) => Array.isArray(list) && list.some(visible)
