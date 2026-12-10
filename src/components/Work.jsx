// Selected work: one article per project, each laid out for its own content. Toit & Trajet leads with
// its map, Milan and the job market draw static row charts (RowChart), Stockz runs on a deep band,
// ShopWise leads with its figure. Fig. 2 to 6 are drawn from each project's data (src/data,
// scripts/figures); the islands add tooltips and the keyboard, and every figure has its numbers in a
// table underneath.
import { site } from '../content/site.js'
import { work } from '../content/work/index.js'
import { COMMUNES } from '../data/toit.js'
import { JOBS } from '../data/jobs.js'
import { STOCKZ } from '../data/stockz.js'
import { PER_RETAILER, RESULTS, RETAILERS } from '../data/shopwise.js'
import { A } from './Link.jsx'
import { Icon } from './Icon.jsx'
import { Island } from './Layout.jsx'
import { DataTable } from './DataTable.jsx'
import { RowChart } from './RowChart.jsx'
import { MATCH } from '../data/milan-match.js'
import ToitMap from '../islands/ToitMap.jsx'
import StockzPanels from '../islands/StockzPanels.jsx'
import ShopSwarm from '../islands/ShopSwarm.jsx'
import { Inline } from '../lib/inline.jsx'
import { workPath } from '../lib/routes.js'
import { fmtDate, fmtEur, fmtNum, fmtPct, fillIn, loc, stackLabel, typo } from '../lib/text.js'

function Head({ p, lang }) {
  const c = p[lang]
  return (
    <>
      <h3 className="proj-title" id={`${p.slug}-title`}>
        {c.title}
      </h3>
      <p className="proj-tagline">
        <Inline text={c.tagline} lang={lang} />
      </p>
    </>
  )
}

function Finding({ p, lang, className = 'proj-finding' }) {
  return (
    <p className={className}>
      <Inline text={p[lang].home.finding} lang={lang} />
    </p>
  )
}

// The stack, the chapter link if any, then the case study and the project's own links.
function Meta({ p, lang }) {
  const c = p[lang]
  const s = site[lang]
  const w = s.work
  const href = workPath(lang, p.slug)
  const links = [
    p.links.code && [p.links.code, w.code],
    // liveNote: a warning next to the app link, such as a slow first search on a free host.
    p.links.live && [p.links.live, p.links.liveNote ? `${w.live} (${loc(p.links.liveNote, lang)})` : w.live],
    p.links.dashboard && [p.links.dashboard, w.dashboard],
  ].filter(Boolean)
  return (
    <div className="proj-meta">
      <p className="proj-stack">
        <span className="sr-only">{s.caseStudy.facts.stack}: </span>
        {typo(p.stack.map((x) => stackLabel(x, lang)).join(', '), lang)}
      </p>
      {c.chapter && (
        <p className="proj-chapter">
          <a href={`${href}#${c.chapter.id}`}>
            {w.chapter} <Icon name="arrow" />
          </a>
        </p>
      )}
      <ul className="proj-links" role="list">
        <li>
          <a className="text-link" href={href}>
            {w.readCase} <Icon name="arrow" />
          </a>
        </li>
        {links.map(([url, label]) => (
          <li key={url}>
            <A href={url} lang={lang}>
              {typo(label, lang)}
            </A>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Caption({ n, text, lang, children }) {
  return (
    <figcaption className="proj-fig-foot">
      <p className="fig-cap" id={`fig${n}-cap`}>
        <b>Fig. {n}.</b> <Inline text={text} lang={lang} />
      </p>
      {children}
    </figcaption>
  )
}

const Swatch = ({ kind }) => <span className={`swatch ${kind}`} aria-hidden="true" />

// ---------------------------------------------------------------- Fig. 2, Toit & Trajet
function ToitFigure({ p, lang }) {
  const f = p[lang].home.fig
  const props = { lang, t: { label: f.label, poles: f.poles, tip: f.tip } }
  const eur = (v) => fmtEur(v, lang)
  const the48 = COMMUNES.filter((c) => c[9]).sort((a, b) => b[6] - a[6])
  return (
    <figure className="proj-fig proj-fig--toit" aria-labelledby="fig2-cap">
      <Island name="ToitMap" props={props}>
        <ToitMap {...props} />
      </Island>
      <div className="fig-key">
        <ul className="fig-legend" role="list">
          <li>
            <Swatch kind="swatch--dot swatch--big swatch--signal" />
            {f.the48}
          </li>
        </ul>
        <div className="fig-key-group">
          <p className="fig-key-title" id="fig2-key">
            {typo(f.legendTitle, lang)}
          </p>
          <ul className="fig-legend" role="list" aria-labelledby="fig2-key">
            {f.steps.map((label, k) => (
              <li key={label}>
                <Swatch kind={`swatch--dot swatch--step${k}`} />
                {typo(label, lang)}
              </li>
            ))}
            <li>
              <Swatch kind="swatch--dot swatch--none" />
              {f.noRoute}
            </li>
          </ul>
        </div>
      </div>
      <Caption n={2} text={f.caption} lang={lang}>
        <DataTable
          toggle={site[lang].work.dataToggle}
          caption={typo(f.table.caption, lang)}
          head={f.table.head.map((label, i) => ({ label, num: i > 0 }))}
          rows={the48.map((c) => [`${c[0]} (${c[1]})`, eur(c[6]), eur(c[4]), eur(c[5]), typo(`${Math.round(c[7])} min`, lang)])}
        />
      </Caption>
    </figure>
  )
}

// ---------------------------------------------------------------- Fig. 3, Milan
// One row per detection setting: the share of its anomalies that fall on a calendar day. The axis
// runs from 80% to 100%, which the caption says.
const MATCH_MIN = 80
const share = (r) => (100 * r.matched) / r.anomalies
const pctTick = (v, lang) => `${v}${lang === 'fr' ? ' ' : ''}%`
function MilanFigure({ p, lang }) {
  const f = p[lang].home.fig
  const rows = MATCH.map((r) => ({
    key: r.id,
    label: typo(f.rows[r.id], lang),
    sub: typo(fillIn(f.count, { n: fmtNum(r.anomalies, lang) }), lang),
    value: fmtPct(share(r), lang),
    mark: { kind: 'dot', x: (share(r) - MATCH_MIN) / (100 - MATCH_MIN) },
    className: r.id === 'multi' ? 'is-subject' : r.id === 'internet' ? 'is-ref' : '',
  }))
  const ticks = [80, 85, 90, 95, 100].map((v) => ({ at: (v - MATCH_MIN) / (100 - MATCH_MIN), label: pctTick(v, lang), minor: v % 10 !== 0 }))
  return (
    <figure className="proj-fig proj-fig--milan" aria-labelledby="fig3-cap">
      <RowChart className="rc--dots" rows={rows} ticks={ticks} axisLabel={typo(f.axis, lang)} />
      <Caption n={3} text={f.caption} lang={lang}>
        <DataTable
          toggle={site[lang].work.dataToggle}
          caption={typo(f.table.caption, lang)}
          head={f.table.head.map((label, i) => ({ label, num: i > 0 }))}
          rows={MATCH.map((r) => [typo(f.rows[r.id], lang), fmtNum(r.anomalies, lang), fmtNum(r.matched, lang), fmtPct(share(r), lang)])}
        />
      </Caption>
    </figure>
  )
}

// ---------------------------------------------------------------- Fig. 4, job market
// The nine skills ranked across the France Travail ads, the one source that returns whole
// descriptions (the caption says why). The square-per-ad grid moved to the case study.
const FT = JOBS.sources.findIndex((s) => s.name === 'France Travail')
const JOB_MAX = 0.3
function JobFigure({ p, lang }) {
  const f = p[lang].home.fig
  const total = JOBS.sources[FT].ads
  const ranked = [...JOBS.skills].sort((a, b) => b.ads[FT] - a.ads[FT])
  const rows = ranked.map((s, i) => ({
    key: s.name,
    label: s.name,
    sub: i === 0 ? typo(fillIn(f.value, { n: fmtNum(s.ads[FT], lang) }), lang) : undefined,
    value: fmtPct((100 * s.ads[FT]) / total, lang),
    mark: { kind: 'bar', x1: s.ads[FT] / total / JOB_MAX },
    className: i < 2 ? 'is-subject' : '',
  }))
  const ticks = [0, 10, 20, 30].map((v) => ({ at: v / 100 / JOB_MAX, label: pctTick(v, lang), minor: v % 20 !== 0 }))
  return (
    <figure className="proj-fig proj-fig--job" aria-labelledby="fig4-cap">
      <RowChart className="rc--bars" rows={rows} ticks={ticks} axisLabel={typo(f.axis, lang)} />
      <Caption n={4} text={f.caption} lang={lang}>
        <DataTable
          toggle={site[lang].work.dataToggle}
          caption={typo(f.table.caption, lang)}
          head={f.table.head.map((label, i) => ({ label, num: i > 0 }))}
          rows={ranked.map((s) => [s.name, fmtNum(s.ads[FT], lang), fmtPct((100 * s.ads[FT]) / total, lang)])}
        />
      </Caption>
    </figure>
  )
}

// ---------------------------------------------------------------- Fig. 5, Stockz
function StockzFigure({ p, lang }) {
  const f = p[lang].home.fig
  const props = { lang, t: { label: f.label, tip: f.tip } }
  // The legend's key repeats the first panel's header, so the two numbers can be matched by eye.
  const first = STOCKZ.windows[0]
  const firstWin = first.prophet < first.naive
  const day = (iso, year) => fmtDate(iso, lang, { day: 'numeric', month: 'short', ...(year && { year: 'numeric' }) })
  return (
    <figure className="proj-fig proj-fig--stockz" aria-labelledby="fig5-cap">
      <Island name="StockzPanels" props={props}>
        <StockzPanels {...props} />
      </Island>
      <ul className="fig-legend" role="list">
        <li>
          <Swatch kind="swatch--dot swatch--ink" />
          {f.legend.close}
        </li>
        <li>
          <Swatch kind="swatch--line" />
          {f.legend.forecast}
        </li>
        <li>
          <Swatch kind="swatch--tick" />
          {f.legend.error}
        </li>
        <li>
          <Swatch kind="swatch--dash" />
          {typo(f.legend.naive, lang)}
        </li>
        <li>
          <span className="fig-key-errs" aria-hidden="true">
            <span className={`pz-f${firstWin ? ' is-low' : ''}`}>{fmtPct(first.prophet, lang, 2)}</span>{' '}
            <span className={`pz-n${firstWin ? '' : ' is-low'}`}>{fmtPct(first.naive, lang, 2)}</span>
          </span>
          {typo(f.legend.key, lang)}
        </li>
      </ul>
      <Caption n={5} text={f.caption} lang={lang}>
        <DataTable
          toggle={site[lang].work.dataToggle}
          caption={typo(f.table.caption, lang)}
          head={f.table.head.map((label, i) => ({ label: typo(label, lang), num: i > 0 && i < 4 }))}
          rows={STOCKZ.windows.map((w) => [
            `${day(w.days[0][0])} – ${day(w.days[w.days.length - 1][0], true)}`,
            fmtNum(w.days.length, lang),
            fmtPct(w.prophet, lang, 2),
            fmtPct(w.naive, lang, 2),
            typo(f.table.closer[w.prophet < w.naive ? 0 : 1], lang),
          ])}
        />
      </Caption>
    </figure>
  )
}

// ---------------------------------------------------------------- Fig. 6, ShopWise
function ShopFigure({ p, lang }) {
  const f = p[lang].home.fig
  const props = { lang, t: { label: f.label, results: f.results, unpriced: f.unpriced, none: f.none, hit: f.hit } }
  const counts = RETAILERS.map((r, i) => `${r} ${fmtNum(PER_RETAILER[i], lang)}`).join(', ')
  const offers = RESULTS.filter((r) => r[3]).sort((a, b) => a[1] - b[1])
  return (
    <figure className="proj-fig proj-fig--shop" aria-labelledby="fig6-cap">
      <Island name="ShopSwarm" props={props}>
        <ShopSwarm {...props} />
      </Island>
      <ul className="fig-legend" role="list">
        <li>
          <Swatch kind="swatch--dot swatch--other" />
          {f.legendOther}
        </li>
        <li>
          <Swatch kind="swatch--dot swatch--big swatch--signal" />
          {f.legendHit}
        </li>
      </ul>
      <Caption n={6} text={f.caption} lang={lang}>
        <DataTable
          toggle={site[lang].work.dataToggle}
          caption={typo(fillIn(f.table.caption, { counts }), lang)}
          head={f.table.head.map((label, i) => ({ label, num: i === 2 }))}
          rows={offers.map((r) => [RETAILERS[r[0]], r[2], fmtEur(r[1], lang, 2)])}
        />
      </Caption>
    </figure>
  )
}

// ---------------------------------------------------------------- the five articles
const LAYOUTS = {
  'toit-et-trajet': ({ p, lang }) => (
    <div className="wrap proj-grid">
      <div className="proj-text">
        <Head p={p} lang={lang} />
        <Finding p={p} lang={lang} />
        <Meta p={p} lang={lang} />
      </div>
      <ToitFigure p={p} lang={lang} />
    </div>
  ),
  'milan-telecom-anomalies': ({ p, lang }) => (
    <div className="wrap proj-grid">
      <div className="proj-text">
        <Head p={p} lang={lang} />
        <Finding p={p} lang={lang} />
        <Meta p={p} lang={lang} />
      </div>
      <MilanFigure p={p} lang={lang} />
    </div>
  ),
  'data-job-market': ({ p, lang }) => (
    <div className="wrap proj-grid">
      <div className="proj-text">
        <Head p={p} lang={lang} />
        <Finding p={p} lang={lang} />
        <Meta p={p} lang={lang} />
      </div>
      <JobFigure p={p} lang={lang} />
    </div>
  ),
  stockz: ({ p, lang }) => (
    <div className="wrap">
      <div className="proj-grid">
        <div className="proj-text">
          <Head p={p} lang={lang} />
        </div>
        <div className="proj-side">
          <Finding p={p} lang={lang} />
          <Meta p={p} lang={lang} />
        </div>
      </div>
      <StockzFigure p={p} lang={lang} />
    </div>
  ),
  shopwise: ({ p, lang }) => (
    <div className="wrap proj-grid">
      <div className="proj-text">
        <Head p={p} lang={lang} />
        <Finding p={p} lang={lang} />
        <Meta p={p} lang={lang} />
      </div>
      <ShopFigure p={p} lang={lang} />
    </div>
  ),
}
const MODIFIER = {
  'toit-et-trajet': 'proj--toit',
  'milan-telecom-anomalies': 'proj--milan',
  'data-job-market': 'proj--job',
  stockz: 'proj--stockz on-deep',
  shopwise: 'proj--shop',
}

export function WorkSection({ lang }) {
  const w = site[lang].work
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap work-head">
        <h2 className="work-title" id="work-title">
          {w.title}
        </h2>
        <p className="work-intro">
          <Inline text={w.intro} lang={lang} />
        </p>
      </div>
      {work.map((p) => {
        const Body = LAYOUTS[p.slug]
        return (
          <article key={p.slug} className={`proj ${MODIFIER[p.slug]}`} aria-labelledby={`${p.slug}-title`}>
            <Body p={p} lang={lang} />
          </article>
        )
      })}
    </section>
  )
}
