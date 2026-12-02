// Phase 2 review prototype: renders the proposed structure and all the copy as static pages,
// straight from src/content, in English and French.
//
//   node docs/redesign/site/build.mjs [outDir]       default outDir: dist/redesign
//   node docs/redesign/site/build.mjs --todo-md      print the TODO(Ronic) list as Markdown
//
// Output: <outDir>/index.html (review notes), <outDir>/site/ (prototype), <outDir>/directions/,
// <outDir>/compare/ and <outDir>/before/. Every page is noindex. Not the production build.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../../..')
const { site, profiles, languages } = await import(pathToFileURL(path.join(repo, 'src/content/site.js')).href)
const { work } = await import(pathToFileURL(path.join(repo, 'src/content/work/index.js')).href)

const P = path.posix
const YEAR = 2026

// ---------- Text helpers ----------

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const NBSP = ' '
const NNBSP = ' '

// Typography on plain text (already escaped). French: narrow spaces in numbers and before ; ? ! %,
// no-break spaces before : and inside « ». Both: no-break space between a number and its unit.
function typo(s, lang) {
  let t = s
  if (lang === 'fr') {
    t = t.replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    t = t.replace(/(\d) %/g, `$1${NNBSP}%`)
    t = t.replace(/ ([;?!])/g, `${NNBSP}$1`)
    t = t.replace(/ :/g, `${NBSP}:`)
    t = t.replace(/« /g, `«${NBSP}`).replace(/ »/g, `${NBSP}»`)
    t = t.replace(/(\d) (?=(?:€|Mo|Go|Ko|km\/h|km|min|h|s|M\+?|m²|ans)(?![\p{L}\d]))/gu, `$1${NBSP}`)
  } else {
    t = t.replace(/(\d) (?=(?:M\+?|K|MB|GB|KB|km\/h|km|min|h|s|ms|%|m²)(?![\p{L}\d]))/gu, `$1${NBSP}`)
  }
  return t
}

const text = (s, lang) => typo(esc(s), lang)
const loc = (v, lang) => (v && typeof v === 'object' ? v[lang] : v)
const isExternal = (href) => /^https?:/.test(href)

function link(href, inner, lang, cls = '') {
  if (isExternal(href)) {
    const nt = site[lang].a11y.newTab
    return `<a class="ext${cls ? ` ${cls}` : ''}" href="${esc(href)}" target="_blank" rel="noopener">${inner}<span class="sr-only"> (${esc(nt)})</span></a>`
  }
  return `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}">${inner}</a>`
}

const todoMark = (note, lang) => `<mark class="todo">TODO(Ronic): ${text(note.trim(), lang)}</mark>`

// Inline markup used in src/content: **strong**, `code`, [text](url), [TODO(Ronic): note].
function inline(raw, lang) {
  if (raw == null) return ''
  const re = /`([^`]+)`|\[TODO\(Ronic\):\s*([^\]]*)\]|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g
  let out = ''
  let last = 0
  let m
  while ((m = re.exec(raw))) {
    out += text(raw.slice(last, m.index), lang)
    if (m[1] !== undefined) out += `<code>${esc(m[1])}</code>`
    else if (m[2] !== undefined) out += todoMark(m[2], lang)
    else if (m[3] !== undefined) out += link(m[4], inline(m[3], lang), lang)
    else if (m[5] !== undefined) out += `<strong>${inline(m[5], lang)}</strong>`
    last = re.lastIndex
  }
  return out + text(raw.slice(last), lang)
}

const hasTodo = (s) => typeof s === 'string' && s.includes('TODO(Ronic)')
const plain = (s) => String(s).replace(/\s*\[TODO\(Ronic\):[^\]]*\]/g, '').trim()

// ---------- Numbers and dates ----------

const locale = (lang) => (lang === 'fr' ? 'fr-FR' : 'en-GB')
const fmtNum = (n, lang) => new Intl.NumberFormat(locale(lang)).format(n)
function fmtDate(iso, lang, opts) {
  const s = new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', ...opts }).format(new Date(`${iso}T00:00:00Z`))
  return lang === 'fr' ? s.replace(/^1 /, '1er ') : s
}

// ---------- Milan data (Fig. 1) ----------

const heroSrc = fs.readFileSync(path.join(here, 'assets/milan-hero.js'), 'utf8')
const MILAN = JSON.parse(heroSrc.slice(heroSrc.indexOf('{'), heroSrc.lastIndexOf('}') + 1))

// The calendar from 1 Nov 2013 to 1 Jan 2014: 62 slots, 10 of them missing from the export.
const slots = []
for (let d = new Date(Date.UTC(2013, 10, 1)); d <= new Date(Date.UTC(2014, 0, 1)); d.setUTCDate(d.getUTCDate() + 1)) {
  const iso = d.toISOString().slice(0, 10)
  slots.push({ iso, day: MILAN.dates.indexOf(iso) })
}
const maxCount = Math.max(...MILAN.counts)
const lastDay = MILAN.dates.length - 1

function readoutHtml(day, lang) {
  const f = site[lang].hero.figure
  const date = fmtDate(MILAN.dates[day], lang, f.dateFormat)
  return text(f.dayLabel, lang)
    .replace('{date}', `<span>${esc(date)}</span>`)
    .replace('{count}', `<b>${esc(fmtNum(MILAN.counts[day], lang))}</b>`)
}
function readoutText(day, lang) {
  const f = site[lang].hero.figure
  return f.dayLabel
    .replace('{date}', fmtDate(MILAN.dates[day], lang, f.dateFormat))
    .replace('{count}', fmtNum(MILAN.counts[day], lang))
}

// One bar per exported day; the gap stands for 11–20 December. interactive: the strip is a slider.
function timeline(lang, { interactive, selected = lastDay, id }) {
  const f = site[lang].hero.figure
  const slotLeft = (i) => ((i + 0.5) / slots.length) * 100
  const xmasSlot = slots.findIndex((s) => s.iso === '2013-12-25')
  const xmas = MILAN.counts[slots[xmasSlot].day]
  const jan = MILAN.counts[lastDay]
  let bars = ''
  let gapOpen = false
  for (const s of slots) {
    if (s.day < 0) {
      if (!gapOpen) {
        const n = slots.filter((x) => x.day < 0).length
        bars += `<span class="tl-gap" style="flex-grow:${n}"><span class="mono">${esc(f.missing)}</span></span>`
        gapOpen = true
      }
      continue
    }
    const c = MILAN.counts[s.day]
    const h = c === 0 ? 0 : Math.max((c / maxCount) * 100, 1.2)
    const cls = ['tl-day', c === 0 ? 'is-zero' : '', s.day === selected ? 'is-on' : ''].filter(Boolean).join(' ')
    bars += `<span class="${cls}" data-i="${s.day}" style="--h:${h.toFixed(2)}%"><i></i></span>`
  }
  const xmasNote = `<span class="tl-note tl-note--xmas" style="left:${(((xmasSlot + 1) / slots.length) * 100).toFixed(2)}%;top:${(
    (1 - xmas / maxCount) *
    100
  ).toFixed(1)}%">${esc(f.ticks.christmas)} · ${esc(fmtNum(xmas, lang))}</span>`
  const ticks = [
    [0, f.ticks.nov],
    [slots.findIndex((s) => s.iso === '2013-12-01'), f.ticks.dec],
    [slots.length - 1, f.ticks.jan],
  ]
  const axis = ticks
    .map(([i, label], n) => `<span style="left:${n === ticks.length - 1 ? 100 : slotLeft(i) - 0.8}%">${esc(label)}</span>`)
    .join('')
  const attrs = interactive
    ? ` id="${id}" role="slider" tabindex="0" aria-label="${esc(f.sliderLabel)}" aria-valuemin="1" aria-valuemax="${
        lastDay + 1
      }" aria-valuenow="${selected + 1}" aria-valuetext="${esc(readoutText(selected, lang))}"`
    : ` aria-hidden="true"`
  return `<div class="timeline${interactive ? '' : ' is-static'}"${attrs}>
      <span class="tl-note tl-note--jan" aria-hidden="true">${esc(f.ticks.jan)} · ${esc(fmtNum(jan, lang))}</span>
      <div class="tl-plot" aria-hidden="true">${bars}${xmasNote}</div>
      <div class="tl-axis mono" aria-hidden="true">${axis}</div>
    </div>`
}

function dataTable(lang) {
  const f = site[lang].hero.figure
  const rows = MILAN.dates
    .map(
      (d, i) =>
        `<tr><th scope="row">${esc(fmtDate(d, lang, { day: 'numeric', month: 'short', year: 'numeric' }))}</th><td class="num">${esc(
          fmtNum(MILAN.counts[i], lang),
        )}</td></tr>`,
    )
    .join('')
  return `<details class="data-toggle fig-data">
        <summary>${esc(f.dataToggle)}</summary>
        <div class="table-wrap"><table class="data-table">
          <caption class="sr-only">${esc(f.timelineLabel)}</caption>
          <thead><tr><th scope="col">${esc(f.dataHead[0])}</th><th scope="col" class="num">${esc(f.dataHead[1])}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </details>`
}

// ---------- Lineage diagram ----------

function wrapWords(str, max) {
  const words = String(str).split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    if (!line) line = w
    else if ((line + ' ' + w).length <= max) line += ' ' + w
    else {
      lines.push(line)
      line = w
    }
  }
  if (line) lines.push(line)
  return lines
}

function lineage(project, lang, figNo) {
  const L = project.lineage
  const t = site[lang].caseStudy
  const stages = L.stages[lang]
  const colW = 220
  const gut = 40
  const nodeW = colW - gut
  const headH = 40
  const labelMax = 22
  const subMax = 24
  const nodes = L.nodes.map((n) => {
    const label = loc(n.label, lang)
    const sub = n.sub ? loc(n.sub, lang) : ''
    return { ...n, label, sub, lLines: wrapWords(label, labelMax), sLines: sub ? wrapWords(sub, subMax) : [] }
  })
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const maxLines = Math.max(...nodes.map((n) => n.lLines.length * 16 + n.sLines.length * 14))
  const boxH = Math.max(48, maxLines + 18)
  const rowH = boxH + 16
  const rows = Math.max(...nodes.map((n) => n.row)) + 1
  const W = stages.length * colW - gut
  const H = headH + rows * rowH - 16 + 2
  const X = (n) => n.stage * colW
  const Y = (n) => headH + n.row * rowH
  const uid = project.slug
  const progress = new Set(nodes.filter((n) => n.status === 'progress').map((n) => n.id))

  const head = stages
    .map(
      (s, i) =>
        `<text class="ln-stage" x="${i * colW}" y="14">${esc(s)}</text><line class="ln-lane" x1="${i * colW}" y1="24" x2="${
          i * colW + nodeW
        }" y2="24"/>`,
    )
    .join('')

  const edges = L.edges
    .map(([a, b]) => {
      const s = byId[a]
      const e = byId[b]
      if (!s || !e) throw new Error(`${project.slug}: unknown edge ${a} → ${b}`)
      const dashed = progress.has(a) || progress.has(b) ? ' is-progress' : ''
      let d
      if (s.stage === e.stage) {
        const x = X(s) + nodeW / 2
        d = e.row > s.row ? `M${x} ${Y(s) + boxH}V${Y(e) - 1}` : `M${x} ${Y(s)}V${Y(e) + boxH + 1}`
      } else {
        const sx = X(s) + nodeW
        const sy = Y(s) + boxH / 2
        const ex = X(e) - 1
        const ey = Y(e) + boxH / 2
        const mx = X(e) - gut / 2
        if (sy === ey) d = `M${sx} ${sy}H${ex}`
        else {
          const r = Math.min(6, Math.abs(ey - sy) / 2)
          const dir = ey > sy ? 1 : -1
          d = `M${sx} ${sy}H${mx - r}Q${mx} ${sy} ${mx} ${sy + dir * r}V${ey - dir * r}Q${mx} ${ey} ${mx + r} ${ey}H${ex}`
        }
      }
      return `<path class="ln-edge${dashed}" d="${d}" marker-end="url(#arr-${uid})"/>`
    })
    .join('')

  const boxes = nodes
    .map((n) => {
      const x = X(n)
      const y = Y(n)
      const cls = ['ln-box', n.status === 'progress' ? 'is-progress' : '', n.stage === 0 ? 'is-source' : ''].filter(Boolean).join(' ')
      const blockH = n.lLines.length * 16 + n.sLines.length * 14
      let ty = y + (boxH - blockH) / 2 + 12
      let spans = ''
      for (const l of n.lLines) {
        spans += `<text class="ln-label" x="${x + 12}" y="${ty}">${esc(l)}</text>`
        ty += 16
      }
      ty -= 1
      for (const l of n.sLines) {
        spans += `<text class="ln-sub" x="${x + 12}" y="${ty}">${esc(l)}</text>`
        ty += 14
      }
      return `<rect class="${cls}" x="${x + 0.5}" y="${y + 0.5}" width="${nodeW - 1}" height="${boxH - 1}" rx="2"/>${spans}`
    })
    .join('')

  const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:${W}px" role="img" aria-label="${esc(
    `${loc(project[lang].title, lang)}: ${t.diagramLabel}`,
  )}"><defs><marker id="arr-${uid}" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ln-arrow" d="M0 0.5L8 4L0 7.5z"/></marker></defs>${head}${edges}${boxes}</svg>`

  const feeds = (n) => L.edges.filter(([a]) => a === n.id).map(([, b]) => byId[b].label)
  const list = `<ol class="stage-list" role="list">${stages
    .map((s, i) => {
      const items = nodes
        .filter((n) => n.stage === i)
        .sort((a, b) => a.row - b.row)
        .map((n) => {
          const f = feeds(n)
          return `<li><span class="node${n.status === 'progress' ? ' is-progress' : ''}">${esc(n.label)}</span>${
            n.sub ? ` <span class="sub">${esc(n.sub)}</span>` : ''
          }${f.length ? `<span class="feeds">→ ${esc(t.feeds)} ${esc(f.join(', '))}</span>` : ''}</li>`
        })
        .join('')
      return `<li><p class="stage-name mono">${esc(s)}</p><ul role="list">${items}</ul></li>`
    })
    .join('')}</ol>`

  const legend = `<ul class="lineage-legend mono" role="list">
      <li><span class="key-box" style="background:var(--bg)"></span>${esc(t.legendSource)}</li>
      <li><span class="key-box"></span>${esc(t.legendStep)}</li>
      ${progress.size ? `<li><span class="key-box key-box--progress"></span>${esc(t.inProgress)}</li>` : ''}
    </ul>`

  return `<figure class="fig lineage">
      <div class="lineage-svg">${svg}</div>
      <div class="lineage-list">${list}</div>
      <figcaption><span class="fig-n">Fig.${NBSP}${figNo}</span>${inline(project[lang].architecture.caption, lang)}</figcaption>
      ${legend}
      <details class="diagram-text lineage-details"><summary>${esc(t.diagramText)}</summary>${list}</details>
    </figure>`
}

// ---------- Page shell ----------

const PAGES = {
  home: (lang) => (lang === 'en' ? 'site/index.html' : 'site/fr/index.html'),
  work: (lang, slug) => (lang === 'en' ? `site/work/${slug}/index.html` : `site/fr/work/${slug}/index.html`),
  notFound: (lang) => (lang === 'en' ? 'site/404.html' : 'site/fr/404.html'),
  review: () => 'index.html',
}
const rel = (from, to, hash = '') => {
  if (from === to) return hash || '#'
  const r = P.relative(P.dirname(from), to)
  return (r || P.basename(to)) + hash
}
const asset = (from, file) => rel(from, `site/assets/${file}`)

const icons = {
  arrow: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h11m0 0L9 3.5M13.5 8 9 12.5" stroke="currentColor" stroke-width="1.6"/></svg>',
  down: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v9m0 0 3.5-3.5M8 11 4.5 7.5M3 14h10" stroke="currentColor" stroke-width="1.6"/></svg>',
  menu: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" stroke-width="1.6"/></svg>',
  play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="2.5" width="9" height="9" fill="currentColor"/></svg>',
}

function i18nJson(lang) {
  const s = site[lang]
  return JSON.stringify({
    lang,
    locale: locale(lang),
    menu: s.a11y.menu,
    closeMenu: s.a11y.closeMenu,
    copy: s.contact.copy,
    copied: s.contact.copied,
    copyFailed: s.contact.copyFailed,
    form: { ...s.form, prototypeNote: 'Prototype: nothing was sent.' },
    figure: {
      dayLabel: s.hero.figure.dayLabel,
      dateFormat: s.hero.figure.dateFormat,
      replay: s.hero.figure.replay,
      stop: s.hero.figure.stop,
      replayDone: s.hero.figure.replayDone,
    },
  }).replace(/</g, '\\u003c')
}

function header(from, lang, { onHome, alt }) {
  const s = site[lang]
  const home = PAGES.home(lang)
  const navHref = (id) => (onHome ? `#${id}` : rel(from, home, `#${id}`))
  const cvHref = navHref('cv-note')
  const other = lang === 'en' ? 'fr' : 'en'
  const cv = `${icons.down}${esc(s.cv.label)} <span class="fmt">${esc(s.cv.format)}</span>`
  return `<header class="site-header" id="top">
  <div class="wrap">
    <a class="wordmark" href="${onHome ? '#top' : rel(from, home)}">${esc(s.hero.name)}</a>
    <nav class="nav" id="site-nav" aria-label="${esc(s.a11y.mainNav)}">
      <ul role="list">
        ${['work', 'experience', 'about', 'contact'].map((id) => `<li><a href="${navHref(id)}">${esc(s.nav[id])}</a></li>`).join('')}
        <li class="nav-cv"><a class="btn-cv" href="${cvHref}">${cv}</a></li>
      </ul>
    </nav>
    <div class="tools">
      <a class="btn-cv" href="${cvHref}">${cv}</a>
      <div class="lang">
        ${
          lang === 'en'
            ? `<span aria-current="true" lang="en">EN</span><a href="${esc(alt)}" hreflang="fr" lang="fr">FR<span class="sr-only"> – ${esc(
                s.a11y.langSwitchLabel,
              )}</span></a>`
            : `<a href="${esc(alt)}" hreflang="en" lang="en">EN<span class="sr-only"> – ${esc(s.a11y.langSwitchLabel)}</span></a><span aria-current="true" lang="fr">FR</span>`
        }
      </div>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">${icons.menu}<span class="menu-label">${esc(
        s.a11y.menu,
      )}</span></button>
    </div>
  </div>
</header>`.replace('{other}', other)
}

function footer(from, lang) {
  const s = site[lang]
  return `<footer class="site-footer">
  <div class="wrap">
    <p class="mono">© ${YEAR} ${esc(s.hero.name)}</p>
    <ul role="list">
      <li>${link(profiles.source, esc(s.footer.source), lang)}</li>
      <li><a href="#top">${esc(s.footer.top)}</a></li>
    </ul>
  </div>
</footer>`
}

function shell({ from, lang, title, description, alt, body, bodyClass = '', onHome = false, scripts = [] }) {
  const s = site[lang]
  const other = lang === 'en' ? 'fr' : 'en'
  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="alternate" hreflang="${other}" href="${esc(alt)}">
<script>document.documentElement.classList.remove('no-js')</script>
<!-- Prototype only: fonts from Google Fonts. The real build self-hosts them (Fontsource, woff2). -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="${asset(from, 'site.css')}">
<link rel="icon" href="${rel(from, 'site/assets/favicon.svg')}" type="image/svg+xml">
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">${esc(s.a11y.skip)}</a>
<aside class="review-bar" aria-label="Prototype notice"><div class="wrap">
  <p>Phase 2 prototype<span class="rb-long">: structure and copy, for review</span>. <mark class="todo">Yellow</mark> = content only you can supply.</p>
  <a href="${rel(from, PAGES.review())}">Review notes</a>
</div></aside>
${header(from, lang, { onHome, alt })}
<main id="main" tabindex="-1">
${body}
</main>
${footer(from, lang)}
<script type="application/json" id="i18n">${i18nJson(lang)}</script>
${scripts.map((src) => `<script src="${asset(from, src)}" defer></script>`).join('\n')}
<script src="${asset(from, 'ui.js')}" defer></script>
</body>
</html>
`
}

// ---------- Home ----------

function hero(from, lang) {
  const h = site[lang].hero
  const s = site[lang]
  const f = h.figure
  const milan = work.find((p) => p.slug === 'milan-telecom-anomalies')
  return `<section class="hero" aria-labelledby="hero-name">
  <div class="wrap">
    <p class="status mono"><span class="dot" aria-hidden="true"></span>${inline(h.status, lang)}</p>
    <h1 class="hero-name" id="hero-name">${esc(h.name)}</h1>
    <div class="grid hero-grid">
      <div class="hero-intro">
        <p class="hero-role">${text(h.role, lang)}</p>
        <p class="hero-value">${inline(h.value, lang)}</p>
        <div class="hero-ctas">
          <a class="btn btn-primary" href="#work">${esc(h.primaryCta)} ${icons.arrow}</a>
          <a class="btn btn-secondary" href="#cv-note">${icons.down}${esc(h.secondaryCta)} <span class="fmt">${esc(s.cv.format)}</span></a>
          <ul class="hero-links" role="list">
            <li>${link(profiles.linkedin, 'LinkedIn', lang)}</li>
            <li>${link(profiles.github, 'GitHub', lang)}</li>
          </ul>
        </div>
        <p class="cv-note" id="cv-note">${inline(s.cv.file, lang)}</p>
      </div>
      <div class="proof">
        <p class="proof-title mono" id="proof-title">${esc(h.proofLabel)}</p>
        <dl aria-labelledby="proof-title">
          ${h.proof.map((p) => `<div><dt>${text(p.label, lang)}</dt><dd>${text(p.value, lang)}</dd></div>`).join('')}
        </dl>
      </div>
    </div>
  </div>
</section>
<section class="fig-band" id="fig1" aria-labelledby="fig1-title">
  <div class="wrap grid">
    <div class="fig-head">
      <p class="fig-num mono">${esc(f.number)}</p>
      <h2 class="fig-headline" id="fig1-title">${inline(f.headline, lang)}</h2>
    </div>
    <div class="fig-text">
      <p class="fig-readout" id="fig1-readout">${readoutHtml(lastDay, lang)}</p>
      ${timeline(lang, { interactive: true, id: 'fig1-timeline' })}
    </div>
    <div class="fig-ctl">
      <div class="fig-controls">
        <button class="replay" type="button" id="fig1-replay">${icons.play}<span>${esc(f.replay)}</span></button>
        <a class="text-link" href="${rel(from, PAGES.work(lang, milan.slug))}">${esc(f.howLink)} ${icons.arrow.replace(
          'aria-hidden="true"',
          'aria-hidden="true" width="16" height="16"',
        )}</a>
      </div>
      <p class="sr-only" aria-live="polite" id="fig1-live"></p>
    </div>
    <div class="fig-map">
      <canvas id="fig1-map" role="img" aria-label="${esc(f.mapLabel)}" width="866" height="433"></canvas>
      <ul class="fig-legend mono" role="list">
        <li><span class="swatch swatch--flag" aria-hidden="true"></span>${esc(f.legendFlagged)}</li>
        <li><span class="swatch swatch--col" aria-hidden="true"></span>${esc(f.legendHeight)}</li>
        <li class="north" aria-hidden="true">${esc(f.north)} ↗</li>
      </ul>
    </div>
    <div class="fig-foot">
      <p class="fig-detail mono">${inline(f.detail, lang)}</p>
      ${dataTable(lang)}
    </div>
  </div>
</section>`
}

function card(from, lang, p, featured) {
  const c = p[lang]
  const w = site[lang].work
  const href = rel(from, PAGES.work(lang, p.slug))
  const ext = [
    p.links.code && link(p.links.code, esc(w.code), lang),
    p.links.live && link(p.links.live, esc(w.live), lang),
    p.links.dashboard && link(p.links.dashboard, esc(w.dashboard), lang),
  ].filter(Boolean)
  const chapter = c.chapter
    ? `<p class="card-chapter"><a href="${href}#${c.chapter.id}">${esc(w.chapter)} →</a></p>`
    : ''
  return `<li class="card${featured ? ' card--featured' : ''}">
    <figure class="card-thumb"><img src="${asset(from, `img/${p.thumb.file}`)}" width="${p.thumb.width}" height="${
      p.thumb.height
    }" alt="${esc(c.thumbAlt)}" loading="lazy" decoding="async"></figure>
    <div class="card-body">
      <p class="card-meta mono">${text(c.kind, lang)} · ${text(p.year, lang)}</p>
      <h3 class="card-title"><a href="${href}">${text(c.title, lang)}</a></h3>
      <p class="card-problem">${inline(c.tagline, lang)}</p>
      <div class="card-result">
        ${c.cardResult.figure ? `<span class="big">${text(c.cardResult.figure, lang)}</span>` : ''}
        <p>${inline(c.cardResult.text, lang)}</p>
      </div>
      <p class="card-stack mono"><span class="sr-only">Stack: </span>${p.stack.map((t) => text(t, lang)).join(' · ')}</p>
      ${chapter}
      <div class="card-foot">
        <span class="card-cta" aria-hidden="true">${esc(w.readCase)} ${icons.arrow}</span>
        <ul class="card-links" role="list">${ext.map((a) => `<li>${a}</li>`).join('')}</ul>
      </div>
    </div>
  </li>`
}

function workSection(from, lang) {
  const w = site[lang].work
  return `<section class="section" id="work" aria-labelledby="work-title">
  <div class="wrap">
    <div class="grid section-head">
      <h2 class="section-title" id="work-title">${esc(w.title)}</h2>
      <p class="section-intro">${inline(w.intro, lang)}</p>
    </div>
    <ol class="work-list" role="list">
      ${work.map((p, i) => card(from, lang, p, i === 0)).join('\n')}
    </ol>
  </div>
</section>`
}

function experienceSection(lang) {
  const e = site[lang].experience
  return `<section class="section" id="experience" aria-labelledby="experience-title">
  <div class="wrap">
    <div class="grid section-head"><h2 class="section-title" id="experience-title">${esc(e.title)}</h2></div>
    <ol class="jobs" role="list">
      ${e.items
        .map(
          (j) => `<li class="job grid">
        <p class="job-when mono">${inline(j.dates, lang)}<br>${inline(j.place, lang)}</p>
        <div class="job-what">
          <h3 class="job-role">${inline(j.role, lang)}<span class="job-company">${text(j.company, lang)}</span></h3>
          <ul>${j.bullets.map((b) => `<li>${inline(b, lang)}</li>`).join('')}</ul>
        </div>
      </li>`,
        )
        .join('')}
    </ol>
  </div>
</section>`
}

function aboutSection(lang) {
  const a = site[lang].about
  return `<section class="section" id="about" aria-labelledby="about-title">
  <div class="wrap">
    <div class="grid section-head"><h2 class="section-title" id="about-title">${esc(a.title)}</h2></div>
    <div class="grid about-grid">
      <div class="about-photo"><div class="photo-slot">${inline(a.photo, lang)}</div></div>
      <div class="about-bio">${a.bio.map((p) => `<p>${inline(p, lang)}</p>`).join('')}</div>
      <div class="about-edu">
        <h3 class="about-sub">${esc(a.educationTitle)}</h3>
        <ul class="edu" role="list">
          ${a.education
            .map(
              (d) => `<li><span class="degree">${inline(d.degree, lang)}</span><span class="school">${inline(d.school, lang)}</span><span class="dates mono">${inline(
                d.dates,
                lang,
              )}</span>${d.note ? `<span class="school">${inline(d.note, lang)}</span>` : ''}</li>`,
            )
            .join('')}
        </ul>
      </div>
      <div class="about-skills">
        <h3 class="about-sub">${esc(a.skillsTitle)}</h3>
        <p class="skills-intro">${inline(a.skillsIntro, lang)}</p>
        <dl class="skills">
          ${a.skills
            .map((g) => `<div><dt class="mono">${esc(g.group)}</dt><dd>${g.items.map((i) => `<span>${inline(i, lang)}</span>`).join('')}</dd></div>`)
            .join('')}
        </dl>
      </div>
    </div>
  </div>
</section>`
}

function contactSection(lang) {
  const c = site[lang].contact
  const f = site[lang].form
  const emailMissing = hasTodo(c.email)
  const field = (id, label, { type = 'text', hint, auto, area } = {}) => {
    const describedBy = [hint ? `f-${id}-hint` : '', `f-${id}-error`].filter(Boolean).join(' ')
    const control = area
      ? `<textarea id="f-${id}" name="${id}" rows="6" required aria-describedby="${describedBy}"></textarea>`
      : `<input id="f-${id}" name="${id}" type="${type}" required autocomplete="${auto}" aria-describedby="${describedBy}"${
          type === 'email' ? ' inputmode="email" spellcheck="false"' : ''
        }>`
    return `<div class="field">
          <label for="f-${id}">${esc(label)}</label>
          ${hint ? `<p class="hint" id="f-${id}-hint">${inline(hint, lang)}</p>` : ''}
          ${control}
          <p class="error" id="f-${id}-error"></p>
        </div>`
  }
  return `<section class="section" id="contact" aria-labelledby="contact-title">
  <div class="wrap">
    <div class="grid section-head">
      <h2 class="section-title" id="contact-title">${esc(c.title)}</h2>
      <p class="contact-line">${inline(c.line, lang)}</p>
    </div>
    <div class="grid contact-grid">
      <div class="contact-direct">
        <span class="label mono" id="email-label">${esc(c.emailLabel)}</span>
        <div class="email-row">
          <span class="email-value" id="email-value">${inline(c.email, lang)}</span>
          <button class="copy-btn" type="button" data-copy="#email-value" aria-describedby="email-label"${emailMissing ? ' disabled' : ''}>${esc(
            c.copy,
          )}</button>
          <span class="copy-status" role="status"></span>
        </div>
        <div class="elsewhere">
          <span class="label mono">${esc(c.elsewhere)}</span>
          <ul role="list">
            ${['linkedin', 'github', 'tableau', 'huggingface']
              .map((k) => {
                const href = profiles[k]
                const host = new URL(href).hostname.replace(/^www\./, '')
                return `<li>${link(href, `<span>${esc(c.links[k])}</span><span class="host">${esc(host)}</span>`, lang)}</li>`
              })
              .join('')}
          </ul>
        </div>
      </div>
      <div class="contact-form">
        <h3 class="form-title">${esc(f.title)}</h3>
        <p class="form-note">${esc(f.requiredNote)}</p>
        <form class="form" id="contact-form" novalidate>
          <div class="form-summary" id="form-summary" tabindex="-1" hidden><h4>${esc(f.summary)}</h4><ul></ul></div>
          ${field('name', f.name, { auto: 'name' })}
          ${field('email', f.email, { type: 'email', hint: f.emailHint, auto: 'email' })}
          ${field('message', f.message, { hint: f.messageHint, area: true })}
          <div class="hp" aria-hidden="true"><label for="f-website">${esc(f.honeypot)}</label><input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${esc(f.submit)}</button>
            <p class="form-status" id="form-status" role="status"></p>
          </div>
        </form>
      </div>
    </div>
  </div>
</section>`
}

function homePage(lang) {
  const from = PAGES.home(lang)
  const s = site[lang]
  const alt = rel(from, PAGES.home(lang === 'en' ? 'fr' : 'en'))
  const body = [hero(from, lang), workSection(from, lang), experienceSection(lang), aboutSection(lang), contactSection(lang)].join('\n')
  return shell({
    from,
    lang,
    title: s.meta.homeTitle,
    description: s.meta.homeDescription,
    alt,
    body,
    bodyClass: 'home',
    onHome: true,
    scripts: ['milan-hero.js', 'hero.js'],
  })
}

// ---------- Case study ----------

function casePage(lang, p, index) {
  const from = PAGES.work(lang, p.slug)
  const s = site[lang]
  const t = s.caseStudy
  const c = p[lang]
  const other = lang === 'en' ? 'fr' : 'en'
  const alt = rel(from, PAGES.work(other, p.slug))
  const home = PAGES.home(lang)
  let fig = 0
  const next = work[(index + 1) % work.length]

  const toc = [
    ['context', t.sections.context],
    ['problem', t.sections.problem],
    ['sources', t.sections.sources],
    ['architecture', t.sections.architecture],
    ['decisions', t.sections.decisions],
    ['results', t.sections.results],
    ...(c.chapter ? [[c.chapter.id, plain(c.chapter.title), 'toc-chapter']] : []),
    ['improve', t.sections.improve],
    ['links', t.sections.links],
  ]

  const facts = [
    c.status ? [t.facts.status, inline(c.status, lang)] : null,
    [t.facts.year, text(p.year, lang)],
    [t.facts.stack, p.stack.map((x) => text(x, lang)).join(' · ')],
    [
      t.facts.links,
      `<ul role="list">${c.links
        .filter((l) => l.href)
        .map((l) => `<li>${link(l.href, text(l.label, lang), lang)}</li>`)
        .join('')}</ul>`,
    ],
  ].filter(Boolean)

  const paras = (arr) => `<div class="prose">${arr.map((x) => `<p>${inline(x, lang)}</p>`).join('')}</div>`
  const section = (id, title, inner) =>
    `<section class="case-section" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${esc(title)}</h2>${inner}</section>`

  const sources = `<div class="table-wrap sources"><table class="data-table">
      <thead><tr>${t.sourcesHead.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${c.sources
        .map(([a, b, d]) => `<tr><th scope="row">${inline(a, lang)}</th><td>${inline(b, lang)}</td><td>${inline(d, lang)}</td></tr>`)
        .join('')}</tbody>
    </table></div>`

  const decisions = (list) =>
    `<ol class="decisions" role="list">${list.map((d) => `<li><h3>${inline(d.title, lang)}</h3><p>${inline(d.body, lang)}</p></li>`).join('')}</ol>`

  const archFig = lineage(p, lang, ++fig)

  const resultItems = `<ul class="results" role="list">${c.results.items
    .map((r) =>
      r.figure
        ? `<li><span class="big">${text(r.figure, lang)}</span><p>${inline(r.text, lang)}</p></li>`
        : `<li class="no-figure"><p>${inline(r.text, lang)}</p></li>`,
    )
    .join('')}</ul>`
  const limit = c.results.limit ? `<p class="limit">${inline(c.results.limit, lang)}</p>` : ''
  let chart = ''
  if (p.figures.chart === 'milan-daily') {
    chart = `<figure class="fig">
        <div class="fig-frame" style="padding:24px 20px 16px">${timeline(lang, { interactive: false })}</div>
        <figcaption><span class="fig-n">Fig.${NBSP}${++fig}</span>${inline(c.results.chart.caption, lang)}</figcaption>
        ${dataTable(lang)}
      </figure>`
  }
  const rf = p.figures.results
  const resultsFig = `<figure class="fig fig--image" style="max-width:${rf.width + 2}px">
      <div class="fig-frame"><img src="${asset(from, `img/${rf.file}`)}" width="${rf.width}" height="${rf.height}" alt="${esc(
        c.results.figure.alt,
      )}" loading="lazy" decoding="async"></div>
      <figcaption><span class="fig-n">Fig.${NBSP}${++fig}</span>${inline(c.results.figure.caption, lang)}</figcaption>
    </figure>`

  const chapter = c.chapter
    ? `<section class="chapter" id="${c.chapter.id}" aria-labelledby="${c.chapter.id}-title">
        <div class="chapter-head"><h2 id="${c.chapter.id}-title">${inline(c.chapter.title, lang)}</h2></div>
        ${paras(c.chapter.intro)}
        <div style="margin-top:var(--s-6)">${decisions(c.chapter.decisions)}</div>
        <div class="chapter-status"><span class="label mono">${esc(t.facts.status)}</span><p>${inline(c.chapter.status, lang)}</p></div>
      </section>`
    : ''

  const links = `<ul role="list">${c.links
    .map((l) => (l.href ? `<li>${link(l.href, text(l.label, lang), lang)}</li>` : `<li class="note">${inline(l.text, lang)}</li>`))
    .join('')}</ul>`

  const body = `<div class="wrap case-top">
    <nav class="breadcrumb" aria-label="${esc(t.breadcrumbLabel)}"><ol role="list">
      <li><a href="${rel(from, home, '#work')}">${esc(t.breadcrumb)}</a></li>
      <li aria-current="page">${text(c.title, lang)}</li>
    </ol></nav>
    <div class="grid case-head">
      <div class="case-intro">
        <p class="case-meta mono">${text(c.kind, lang)} · ${text(p.year, lang)}</p>
        <h1 class="case-title">${text(c.title, lang)}</h1>
        <p class="case-tagline">${inline(c.tagline, lang)}</p>
        <p class="case-lede">${inline(c.lede, lang)}</p>
      </div>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
    <div class="key-result">
      ${c.cardResult.figure ? `<span class="big">${text(c.cardResult.figure, lang)}</span>` : ''}
      <div><span class="label mono">${esc(t.keyResult)}</span><p>${inline(c.cardResult.text, lang)}</p></div>
    </div>
    <nav class="toc" aria-label="${esc(t.onThisPage)}">
      <span class="label mono">${esc(t.onThisPage)}</span>
      <ol role="list">${toc.map(([id, label, cls]) => `<li${cls ? ` class="${cls}"` : ''}><a href="#${id}">${esc(label)}</a></li>`).join('')}</ol>
    </nav>
  </div>
  <div class="wrap case-body">
    ${section('context', t.sections.context, paras(c.context))}
    ${section('problem', t.sections.problem, paras(c.problem))}
    ${section('sources', t.sections.sources, sources)}
    ${section('architecture', t.sections.architecture, archFig)}
    ${section('decisions', t.sections.decisions, decisions(c.decisions))}
    ${section('results', t.sections.results, resultItems + limit + chart + resultsFig)}
    ${chapter}
    ${section('improve', t.sections.improve, `<div class="prose"><ul>${c.improve.map((x) => `<li>${inline(x, lang)}</li>`).join('')}</ul></div>`)}
    ${section('links', t.sections.links, `<div class="case-links">${links}</div>`)}
    <nav class="case-next" aria-label="${esc(t.next)}" style="margin-top:var(--s-9)">
      <a href="${rel(from, PAGES.work(lang, next.slug))}"><span class="label mono">${esc(t.next)}</span><span class="next-title">${text(
        next[lang].title,
        lang,
      )} →</span></a>
      <a class="all" href="${rel(from, home, '#work')}">${esc(t.allWork)}</a>
    </nav>
  </div>`

  return shell({
    from,
    lang,
    title: s.meta.workTitle.replace('{title}', plain(c.title)),
    description: plain(c.tagline),
    alt,
    body,
  })
}

// ---------- 404 ----------

function notFoundPage(lang) {
  const from = PAGES.notFound(lang)
  const s = site[lang]
  const n = s.notFound
  const home = PAGES.home(lang)
  const body = `<div class="wrap nf">
    <p class="code mono">${esc(n.code)}</p>
    <h1>${esc(n.title)}</h1>
    <p class="body">${inline(n.body, lang)}</p>
    <pre aria-hidden="true">SELECT * FROM pages WHERE path = '<span data-path>/old-link</span>';
<span class="c">-- 0 rows</span></pre>
    <ul role="list">
      <li><a class="btn btn-primary" href="${rel(from, home)}">${esc(n.links.home)}</a></li>
      <li><a class="btn btn-secondary" href="${rel(from, home, '#work')}">${esc(n.links.work)}</a></li>
      <li><a class="btn btn-secondary" href="${rel(from, home, '#contact')}">${esc(n.links.contact)}</a></li>
    </ul>
  </div>`
  return shell({
    from,
    lang,
    title: s.meta.notFoundTitle,
    description: n.body,
    alt: rel(from, PAGES.notFound(lang === 'en' ? 'fr' : 'en')),
    body,
  })
}

// ---------- Review notes ----------

// Every TODO(Ronic) in src/content, with file and line.
function collectTodos() {
  const files = ['src/content/site.js', ...fs.readdirSync(path.join(repo, 'src/content/work')).map((f) => `src/content/work/${f}`)]
  const out = []
  for (const file of files) {
    const lines = fs.readFileSync(path.join(repo, file), 'utf8').split('\n')
    lines.forEach((line, i) => {
      // Comment lines only count in the "// TODO(Ronic): ..." form (the file header describes the syntax).
      const isComment = /^\s*\/\//.test(line)
      const marks = isComment ? [] : [...line.matchAll(/\[TODO\(Ronic\):\s*([^\]]*)\]/g)].map((m) => m[1].trim())
      const comment = line.match(/\/\/\s*TODO\(Ronic\):\s*(.*)$/)
      if (comment) marks.push(comment[1].trim())
      for (const note of marks) out.push({ file, line: i + 1, note })
    })
  }
  return out
}

// A small Markdown subset for the README: headings, paragraphs, lists, tables, code, links.
let tableNo = 0
function markdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  const md = (s) =>
    esc(s)
      .replace(/`([^`]+)`/g, (_, c) => `<code>${c.replace(/(.)\//g, '$1/<wbr>')}</code>`) // paths break after a slash, never the first
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`)
  let html = ''
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) {
      const level = Math.min(h[1].length + 1, 4)
      const id = h[2].toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '')
      html += `<h${level} id="${id}">${md(h[2])}</h${level}>`
      i++
      continue
    }
    if (line.startsWith('```')) {
      let code = ''
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code += esc(lines[i++]) + '\n'
      i++
      html += `<pre class="mono">${code}</pre>`
      continue
    }
    if (line.startsWith('|')) {
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++])
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const [head, , ...bodyRows] = rows
      html += `<div class="table-wrap" role="region" aria-label="Table ${++tableNo}" tabindex="0"><table class="data-table"><thead><tr>${cells(head)
        .map((c) => (c ? `<th scope="col">${md(c)}</th>` : '<td></td>'))
        .join('')}</tr></thead><tbody>${bodyRows
        .map((r) => `<tr>${cells(r).map((c) => `<td>${md(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`
      continue
    }
    const li = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
    if (li) {
      const ordered = /\d/.test(li[2])
      const items = []
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
        if (m && m[1].length === li[1].length) items.push(m[3])
        else if (m && m[1].length > li[1].length) items[items.length - 1] += `\n${lines[i]}`
        else if (lines[i].trim() && /^\s{2,}/.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim()
        else break
        i++
      }
      const renderItem = (it) => {
        const [first, ...rest] = it.split('\n')
        return `<li>${md(first)}${rest.length ? markdown(rest.map((r) => r.replace(/^\s{2}/, '')).join('\n')) : ''}</li>`
      }
      html += ordered ? `<ol>${items.map(renderItem).join('')}</ol>` : `<ul>${items.map(renderItem).join('')}</ul>`
      continue
    }
    let para = line
    i++
    while (i < lines.length && lines[i].trim() && !/^(#|\||```|\s*([-*]|\d+\.)\s)/.test(lines[i])) para += ' ' + lines[i++].trim()
    html += `<p>${md(para)}</p>`
  }
  return html
}

function reviewPage(todos) {
  const from = PAGES.review()
  // The README keeps a snapshot of the TODO list; this page shows the live one above it.
  const readme = fs
    .readFileSync(path.join(repo, 'docs/redesign/README.md'), 'utf8')
    .replace(/<!-- todo-list:start -->[\s\S]*?<!-- todo-list:end -->/, '[The current list is at the top of this page](#todo).')
  const open = [
    [PAGES.home('en'), 'Home', 'English · /'],
    [PAGES.home('fr'), 'Accueil', 'Français · /fr/'],
    ...work.flatMap((p) => [
      [PAGES.work('en', p.slug), plain(p.en.title), `Case study · /work/${p.slug}/`],
      [PAGES.work('fr', p.slug), plain(p.fr.title), `Étude de cas · /fr/work/${p.slug}/`],
    ]),
    [PAGES.notFound('en'), 'Page not found', '404 · English'],
    [PAGES.notFound('fr'), 'Page introuvable', '404 · Français'],
    ['directions/index.html', 'Phase 1 directions', 'The three mockups from checkpoint 1'],
  ]
  const compareDir = path.join(repo, 'docs/redesign/compare')
  const compare = fs.existsSync(compareDir)
    ? fs
        .readdirSync(compareDir)
        .filter((f) => /\.(webp|png|jpg)$/.test(f))
        .sort()
        .map((f) => `<figure><img src="compare/${f}" alt="Before and after: ${esc(f.replace(/\.\w+$/, '').replace(/-/g, ' '))}" loading="lazy"><figcaption class="mono">${esc(f)}</figcaption></figure>`)
        .join('')
    : ''
  const byFile = {}
  for (const t of todos) (byFile[t.file] ||= []).push(t)
  const todoHtml = Object.entries(byFile)
    .map(
      ([file, list]) =>
        `<h3>${esc(file)} · ${list.length}</h3><ul class="todo-list" role="list">${list
          .map((t) => `<li><code>${esc(file)}:${t.line}</code><span>${esc(t.note)}</span></li>`)
          .join('')}</ul>`,
    )
    .join('')
  const body = `<div class="wrap">
    <h1>Portfolio redesign · review</h1>
    <p class="lead">Phase 2: the full structure and all the copy, in English and French, rendered from <code>src/content</code>. Nothing here is the production build: it exists so you can review on any device before Phase 3.</p>
    <h2 id="open">Open the prototype</h2>
    <ul class="open-grid" role="list">${open
      .map(([href, title, sub]) => `<li><a href="${rel(from, href)}"><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`)
      .join('')}</ul>
    ${compare ? `<h2 id="compare">Before and after</h2><div class="compare">${compare}</div>` : ''}
    <h2 id="todo">Everything still marked TODO(Ronic) · ${todos.length}</h2>
    ${todoHtml}
    <h2 id="notes">Working notes (docs/redesign/README.md)</h2>
    <div class="md">${markdown(readme)}</div>
  </div>`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Portfolio redesign · review</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="site/assets/site.css">
<link rel="icon" href="site/assets/favicon.svg" type="image/svg+xml">
</head>
<body class="review">
<main>${body}</main>
</body>
</html>
`
}

// ---------- Build ----------

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name)
    const d = path.join(dest, entry.name)
    if (entry.isDirectory()) copyDir(s, d)
    else fs.copyFileSync(s, d)
  }
}

function write(outDir, rel, html) {
  const file = path.join(outDir, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

export function build(outDir) {
  const todos = collectTodos()
  fs.rmSync(outDir, { recursive: true, force: true })
  for (const lang of languages) {
    write(outDir, PAGES.home(lang), homePage(lang))
    work.forEach((p, i) => write(outDir, PAGES.work(lang, p.slug), casePage(lang, p, i)))
    write(outDir, PAGES.notFound(lang), notFoundPage(lang))
  }
  write(outDir, PAGES.review(), reviewPage(todos))
  copyDir(path.join(here, 'assets'), path.join(outDir, 'site/assets'))
  copyDir(path.join(repo, 'docs/redesign/directions'), path.join(outDir, 'directions'))
  copyDir(path.join(repo, 'docs/redesign/compare'), path.join(outDir, 'compare'))
  copyDir(path.join(repo, 'docs/redesign/before'), path.join(outDir, 'before'))
  return { pages: languages.length * (work.length + 2) + 1, todos: todos.length }
}

const args = process.argv.slice(2)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args.includes('--todo-md')) {
    for (const t of collectTodos()) console.log(`- \`${t.file}:${t.line}\` ${t.note}`)
  } else {
    const outDir = path.resolve(args[0] || path.join(repo, 'dist/redesign'))
    const r = build(outDir)
    console.log(`redesign review: ${r.pages} pages, ${r.todos} TODO(Ronic) marks → ${path.relative(repo, outDir) || outDir}`)
  }
}
