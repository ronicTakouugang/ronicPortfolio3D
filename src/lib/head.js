// <head> tags for a page: title, description, canonical, hreflang, Open Graph, Twitter and JSON-LD.
import { site, profiles } from '../content/site.js'
import { findWork } from '../content/work/index.js'
import { SITE_URL, absolute, homePath, workPath } from './routes.js'
import { plain, stackName } from './text.js'
import { TOOLS } from './tools.js'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c')
const OG_LOCALE = { fr: 'fr_FR', en: 'en_GB' }

export const ogImagePath = (route) =>
  route.page === 'work' ? `/og/${route.slug}-${route.lang}.png` : `/og/home-${route.lang}.png`

function person(lang) {
  const s = site[lang]
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: s.hero.name,
    url: absolute(homePath(lang)),
    jobTitle: plain(s.hero.role).replace(/, Paris$/, ''),
    email: `mailto:${profiles.email}`,
    sameAs: [profiles.linkedin, profiles.github, profiles.huggingface, profiles.tableau],
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Université Paris 8' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Institut Universitaire Saint Jean' },
    knowsAbout: [...TOOLS.keys()],
  }
}

// Title, description, URLs and structured data of a page.
export function pageMeta(route) {
  const lang = route.lang
  const s = site[lang]
  if (route.page === 'home') {
    return {
      title: s.meta.homeTitle,
      description: s.meta.homeDescription,
      type: 'website',
      alternates: { fr: homePath('fr'), en: homePath('en') },
      imageAlt: `${s.hero.name} · ${plain(s.hero.role)}`,
      jsonLd: { '@context': 'https://schema.org', ...person(lang) },
    }
  }
  if (route.page === 'work') {
    const p = findWork(route.slug)
    const c = p[lang]
    const title = plain(c.title)
    const description = plain(c.tagline)
    return {
      title: s.meta.workTitle.replace('{title}', title),
      description,
      type: 'article',
      alternates: { fr: workPath('fr', p.slug), en: workPath('en', p.slug) },
      imageAlt: `${title}: ${plain(c.cardResult.figure)} ${plain(c.cardResult.text)}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: title,
        description,
        inLanguage: lang,
        url: absolute(workPath(lang, p.slug)),
        image: absolute(ogImagePath(route)),
        keywords: p.stack.map(stackName).join(', '),
        author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: s.hero.name, url: absolute(homePath(lang)) },
      },
    }
  }
  return {
    title: `${site.fr.meta.notFoundTitle.split(' · ')[0]} · ${site.en.notFound.title} · ${s.meta.siteName}`,
    description: `${site.fr.notFound.body} ${site.en.notFound.body}`,
    notFound: true,
  }
}

export function headTags(route, { production }) {
  const m = pageMeta(route)
  const tags = [`<title>${esc(m.title)}</title>`, `<meta name="description" content="${esc(m.description)}">`]
  if (!production || m.notFound) tags.push('<meta name="robots" content="noindex">')
  if (m.notFound) return tags.join('\n    ')

  const url = absolute(route.path)
  const image = absolute(ogImagePath(route))
  const other = route.lang === 'fr' ? 'en' : 'fr'
  tags.push(
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" hreflang="fr" href="${absolute(m.alternates.fr)}">`,
    `<link rel="alternate" hreflang="en" href="${absolute(m.alternates.en)}">`,
    `<link rel="alternate" hreflang="x-default" href="${absolute(m.alternates.fr)}">`,
    `<meta property="og:type" content="${m.type}">`,
    `<meta property="og:site_name" content="${esc(site[route.lang].meta.siteName)}">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${OG_LOCALE[route.lang]}">`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[other]}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(m.imageAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${esc(m.imageAlt)}">`,
    `<script type="application/ld+json">${json(m.jsonLd)}</script>`,
  )
  return tags.join('\n    ')
}
