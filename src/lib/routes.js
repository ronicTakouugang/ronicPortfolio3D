// URLs of every page. French is the default language (/), English lives under /en/.
import { work } from '../content/work/index.js'

// Production origin, for canonical URLs, Open Graph and the sitemap.
export const SITE_URL = 'https://ronic-portfolio3-d.vercel.app'

export const homePath = (lang) => (lang === 'fr' ? '/' : '/en/')
export const workPath = (lang, slug) => (lang === 'fr' ? `/work/${slug}/` : `/en/work/${slug}/`)
export const otherLang = (lang) => (lang === 'fr' ? 'en' : 'fr')
export const absolute = (p) => `${SITE_URL}${p}`

// Every page that gets its own HTML file.
export function allRoutes() {
  const routes = []
  for (const lang of ['fr', 'en']) {
    routes.push({ page: 'home', lang, path: homePath(lang) })
    for (const p of work) routes.push({ page: 'work', lang, slug: p.slug, path: workPath(lang, p.slug) })
  }
  routes.push({ page: 'notFound', lang: 'fr', path: '/404.html' })
  return routes
}

// The route for a URL path, or the 404 route.
export function matchRoute(urlPath) {
  const p = urlPath.endsWith('/') || urlPath.endsWith('.html') ? urlPath : `${urlPath}/`
  return allRoutes().find((r) => r.path === p) ?? { page: 'notFound', lang: p.startsWith('/en/') ? 'en' : 'fr', path: p }
}

// The same page in the other language.
export function alternatePath(route) {
  const lang = otherLang(route.lang)
  if (route.page === 'home') return homePath(lang)
  if (route.page === 'work') return workPath(lang, route.slug)
  return homePath(lang)
}
