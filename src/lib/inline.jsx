// Renders the inline markup used in src/content: **strong**, `code`, [text](url) and
// [TODO(Ronic): note]. TODO marks only render while showTodos() is true (dev and preview builds).
import { typo, showTodos, stripTodos } from './text.js'
import { ordinals } from './ordinals.jsx'
import { A } from '../components/Link.jsx'

const RE = /`([^`]+)`|\[TODO\(Ronic\):\s*([^\]]*)\]|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g

function parse(raw, lang, keyPrefix) {
  if (raw == null || raw === '') return null
  const src = showTodos() ? String(raw) : stripTodos(raw)
  const out = []
  let last = 0
  let n = 0
  let m
  const re = new RegExp(RE.source, 'g')
  const text = (s) => out.push(ordinals(typo(s, lang), lang, `${keyPrefix}o${n++}-`))
  while ((m = re.exec(src))) {
    if (m.index > last) text(src.slice(last, m.index))
    const key = `${keyPrefix}${n++}`
    if (m[1] !== undefined) out.push(<code key={key}>{m[1]}</code>)
    else if (m[2] !== undefined)
      out.push(
        <mark className="todo" key={key}>
          TODO(Ronic): {typo(m[2].trim(), lang)}
        </mark>,
      )
    else if (m[3] !== undefined)
      out.push(
        <A key={key} href={m[4]} lang={lang}>
          {parse(m[3], lang, `${key}-`)}
        </A>,
      )
    else if (m[5] !== undefined) out.push(<strong key={key}>{parse(m[5], lang, `${key}-`)}</strong>)
    last = re.lastIndex
  }
  if (last < src.length) text(src.slice(last))
  return out.length === 1 ? out[0] : out
}

export function Inline({ text, lang }) {
  return <>{parse(text, lang, 'i')}</>
}
