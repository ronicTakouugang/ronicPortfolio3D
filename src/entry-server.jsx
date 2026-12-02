// Server render: one call per page, at build time (scripts/prerender.mjs) and in development
// (the middleware in vite.config.js).
import { renderToString } from 'react-dom/server'
import { Page } from './pages/Page.jsx'
import { headTags, pageMeta } from './lib/head.js'
import { setBuildContext } from './lib/context.js'
import { SITE_URL, matchRoute, allRoutes } from './lib/routes.js'
import { setShowTodos } from './lib/text.js'

export { SITE_URL, allRoutes, pageMeta }

// options: production (no TODO marks, indexable) and publicFileExists(path), used for the CV links.
export function render(urlPath, { production = false, publicFileExists } = {}) {
  setShowTodos(!production)
  setBuildContext({ production, publicFileExists: publicFileExists ?? (() => true) })
  const route = matchRoute(urlPath)
  return {
    route,
    lang: route.lang,
    status: route.page === 'notFound' ? 404 : 200,
    head: headTags(route, { production }),
    html: renderToString(<Page route={route} />),
  }
}

// Fills index.html (or its built copy) with a rendered page.
export function fillTemplate(template, page, extraHead = '') {
  return template
    .replace('<html lang="fr"', `<html lang="${page.lang}"`)
    .replace('<!--app-head-->', `${page.head}${extraHead ? `\n    ${extraHead}` : ''}`)
    .replace('<!--app-html-->', page.html)
}
