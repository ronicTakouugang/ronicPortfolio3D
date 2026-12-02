// Browser entry: the styles, then the islands. Each [data-island] element was rendered on the server
// with the same props; it hydrates at once (data-when="load") or when it comes near the viewport.
import './styles/site.css'
import { createElement } from 'react'
import { hydrateRoot } from 'react-dom/client'

const islands = import.meta.glob('./islands/*.jsx')

function hydrate(el) {
  const load = islands[`./islands/${el.dataset.island}.jsx`]
  if (!load) return
  const props = JSON.parse(el.dataset.props || '{}')
  load().then((mod) => hydrateRoot(el, createElement(mod.default, props)))
}

const later = []
for (const el of document.querySelectorAll('[data-island]')) {
  if (el.dataset.when === 'load' || !('IntersectionObserver' in window)) hydrate(el)
  else later.push(el)
}

// The wrappers have display: contents and no box of their own, so watch their first child.
if (later.length) {
  const byTarget = new Map(later.map((el) => [el.firstElementChild ?? el, el]))
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        io.unobserve(entry.target)
        hydrate(byTarget.get(entry.target))
      }
    },
    { rootMargin: '300px 0px' },
  )
  for (const target of byTarget.keys()) io.observe(target)
}
