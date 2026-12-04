// French ordinals (1er, 1re, 2e, 332e): the suffix set as a superscript, in text content only.
// Attributes (aria-label, aria-valuetext) keep the plain form, which screen readers read as an ordinal.
// No lookbehind in the pattern: older Safari can't parse it, and this module ships in the Fig. 1 island.
const ORD = /(^|[^\p{L}\p{N}])(\d+)(ers|res|es|er|re|e)(?![\p{L}\p{N}])/gu

export function ordinals(text, lang, key = 'o') {
  if (lang !== 'fr' || typeof text !== 'string' || !/\d/.test(text)) return text
  const out = []
  let last = 0
  let n = 0
  for (const m of text.matchAll(ORD)) {
    const end = m.index + m[1].length + m[2].length
    out.push(
      text.slice(last, end),
      <sup className="ord" key={`${key}${n++}`}>
        {m[3]}
      </sup>,
    )
    last = end + m[3].length
  }
  if (n === 0) return text
  if (last < text.length) out.push(text.slice(last))
  return out
}
