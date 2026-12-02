// Last build step: renders every page to dist/<path>/index.html with the server bundle, then writes
// sitemap.xml and robots.txt. Production builds (VERCEL_ENV=production) leave out TODO marks, link
// only the CV files that exist and are indexable; every other build is marked noindex.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')
const production = process.env.VERCEL_ENV === 'production'
// On Vercel a missing VERCEL_ENV would silently ship a production site marked noindex: stop instead.
if (process.env.VERCEL && !process.env.VERCEL_ENV) {
  throw new Error('VERCEL_ENV is not set: enable "Automatically expose System Environment Variables" in the project settings')
}

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const manifestFile = path.join(dist, 'manifest.json')
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
const { render, fillTemplate, allRoutes, SITE_URL } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const publicFileExists = (p) => fs.existsSync(path.join(root, 'public', decodeURIComponent(p)))

// Chunks the entry already loads: Vite preloads them from index.html.
const loaded = new Set()
const collect = (key, into) => {
  if (into.has(key) || !manifest[key]) return
  into.add(key)
  for (const dep of manifest[key].imports ?? []) collect(dep, into)
}
collect('index.html', loaded)

// <link rel="modulepreload"> for islands that hydrate at once, so their code doesn't wait for the entry.
function preloads(html) {
  const keys = new Set()
  for (const [, name, when] of html.matchAll(/class="island" data-island="(\w+)"(?: data-when="(\w+)")?/g)) {
    if (when === 'load') collect(`src/islands/${name}.jsx`, keys)
  }
  return [...keys]
    .filter((key) => !loaded.has(key))
    .map((key) => `<link rel="modulepreload" crossorigin href="/${manifest[key].file}">`)
    .join('\n    ')
}

const routes = allRoutes()
for (const route of routes) {
  const page = render(route.path, { production, publicFileExists })
  if (page.route.page !== route.page) throw new Error(`${route.path} did not render its own page`)
  const out = route.path.endsWith('.html')
    ? path.join(dist, route.path)
    : path.join(dist, route.path, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, fillTemplate(template, page, preloads(page.html)))
}

const pages = routes.filter((r) => r.page !== 'notFound')
const alternates = (r) => {
  const same = pages.filter((x) => x.page === r.page && x.slug === r.slug)
  const href = (lang) => `${SITE_URL}${same.find((x) => x.lang === lang).path}`
  return ['fr', 'en', 'x-default']
    .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href(l === 'x-default' ? 'fr' : l)}"/>`)
    .join('\n')
}
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((r) => `  <url>\n    <loc>${SITE_URL}${r.path}</loc>\n${alternates(r)}\n  </url>`).join('\n')}
</urlset>
`,
)
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  production ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
)

fs.rmSync(manifestFile)
fs.rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: ${routes.length} pages, sitemap.xml and robots.txt (${production ? 'production' : 'preview'})`)
