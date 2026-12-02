// Props for the Header island: everything it shows, already resolved for the page.
import { site } from '../content/site.js'
import { cvFiles } from './context.js'
import { homePath, alternatePath } from './routes.js'

export function headerProps(route) {
  const lang = route.lang
  const s = site[lang]
  const home = homePath(lang)
  const onHome = route.page === 'home'
  const href = (id) => (onHome ? `#${id}` : `${home}#${id}`)
  return {
    lang,
    name: s.hero.name,
    homeHref: onHome ? '#top' : home,
    nav: ['work', 'experience', 'about', 'contact'].map((id) => ({ id, label: s.nav[id], href: href(id) })),
    cv: { label: s.cv.label, format: s.cv.format, menuLabel: s.cv.menuLabel, files: cvFiles(lang) },
    alt: alternatePath(route),
    a11y: {
      menu: s.a11y.menu,
      closeMenu: s.a11y.closeMenu,
      mainNav: s.a11y.mainNav,
      langSwitchLabel: s.a11y.langSwitchLabel,
    },
  }
}
