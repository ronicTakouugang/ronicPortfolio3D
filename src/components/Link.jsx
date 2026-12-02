// Link: internal links are plain anchors. External links open in a new tab, show an arrow (CSS)
// and say so to screen readers.
import { isExternal } from '../lib/text.js'

const NEW_TAB = { fr: 's’ouvre dans un nouvel onglet', en: 'opens in a new tab' }

export function A({ href, lang = 'fr', className = '', children, ...rest }) {
  if (isExternal(href)) {
    return (
      <a className={`ext${className ? ` ${className}` : ''}`} href={href} target="_blank" rel="noopener" {...rest}>
        {children}
        <span className="sr-only"> ({NEW_TAB[lang]})</span>
      </a>
    )
  }
  return (
    <a className={className || undefined} href={href} {...rest}>
      {children}
    </a>
  )
}
