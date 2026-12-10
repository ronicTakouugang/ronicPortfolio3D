// Case study: context, problem, data sources, architecture, decisions, results, an optional chapter,
// what I'd improve and links. Sections whose content is still a TODO are left out of production builds.
import { Fragment } from 'react'
import { site } from '../content/site.js'
import { work, findWork } from '../content/work/index.js'
import { dates, counts } from '../data/milan.js'
import { Island, Layout, Picture } from '../components/Layout.jsx'
import { DataTable } from '../components/DataTable.jsx'
import { A } from '../components/Link.jsx'
import { Lineage } from '../components/Lineage.jsx'
import { MilanTable } from '../components/MilanTable.jsx'
import { Timeline } from '../components/Timeline.jsx'
import JobWaffle from '../islands/JobWaffle.jsx'
import { JOBS } from '../data/jobs.js'
import { Inline } from '../lib/inline.jsx'
import { homePath, workPath } from '../lib/routes.js'
import { fillIn, fmtNum, fmtPct, hasContent, plain, stackLabel, typo, visible } from '../lib/text.js'

const fileName = (file) => file.replace(/\.\w+$/, '')
const FIG = 'Fig. '

function Prose({ paras, lang }) {
  return (
    <div className="prose">
      {paras.filter(visible).map((p) => (
        <p key={p}>
          <Inline text={p} lang={lang} />
        </p>
      ))}
    </div>
  )
}

function Decisions({ list, lang }) {
  return (
    <ol className="decisions" role="list">
      {list.map((d) => (
        <li key={d.title}>
          <h3>
            <Inline text={d.title} lang={lang} />
          </h3>
          <p>
            <Inline text={d.body} lang={lang} />
          </p>
        </li>
      ))}
    </ol>
  )
}

function CaseSection({ id, title, children }) {
  return (
    <section className="case-section" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  )
}

function MilanChart({ lang, caption, figNo }) {
  const f = site[lang].hero.figure
  const last = dates.length - 1
  const xmas = dates.indexOf('2013-12-25')
  const labels = {
    ticks: f.ticks,
    missing: f.missing,
    janNote: `${f.ticks.jan} · ${fmtNum(counts[last], lang)}`,
    xmasNote: `${f.ticks.christmas} · ${fmtNum(counts[xmas], lang)}`,
  }
  return (
    <figure className="fig">
      <div className="fig-frame fig-frame--chart">
        <Timeline labels={labels} lang={lang} />
      </div>
      <figcaption>
        <span className="fig-n">
          {FIG}
          {figNo}.
        </span>
        <Inline text={caption} lang={lang} />
      </figcaption>
      <MilanTable lang={lang} toggle={f.dataToggle} caption={f.timelineLabel} head={f.dataHead} />
    </figure>
  )
}

// The job market's square-per-ad figure (on the home page until the design pass; Fig. 4 there now
// ranks the skills across the France Travail ads alone): every ad, one block per source.
function WaffleFigure({ lang, f, figNo }) {
  const props = { lang, t: { picker: f.picker, label: f.label, names: f.names, returns: f.returns } }
  const counts = JOBS.sources.map((s) => `${s.name} ${fmtNum(s.ads, lang)}`).join(', ')
  return (
    <figure className="fig fig--waffle">
      <Island name="JobWaffle" props={props}>
        <JobWaffle {...props} />
      </Island>
      <ul className="fig-legend" role="list">
        <li>
          <span className="swatch swatch--sq swatch--signal" aria-hidden="true" />
          {f.legendHit}
        </li>
        <li>
          <span className="swatch swatch--sq swatch--context" aria-hidden="true" />
          {typo(f.legendRest, lang)}
        </li>
      </ul>
      <figcaption>
        <span className="fig-n">
          {FIG}
          {figNo}.
        </span>
        <Inline text={f.caption} lang={lang} />
      </figcaption>
      <DataTable
        toggle={site[lang].work.dataToggle}
        caption={typo(fillIn(f.table.caption, { counts }), lang)}
        head={f.table.head.map((label, i) => ({ label, num: i > 0 }))}
        rows={JOBS.skills.map((s) => [
          s.name,
          ...s.ads.map((n, i) => `${fmtNum(n, lang)} (${fmtPct((100 * n) / JOBS.sources[i].ads, lang)})`),
        ])}
      />
    </figure>
  )
}

export function CaseStudy({ route }) {
  const lang = route.lang
  const p = findWork(route.slug)
  const s = site[lang]
  const t = s.caseStudy
  const c = p[lang]
  const index = work.indexOf(p)
  const next = work[(index + 1) % work.length]
  const home = homePath(lang)
  const showImprove = hasContent(c.improve)
  // Figure numbers, in page order: the architecture diagram; in the results, the project's screenshot
  // and the Milan chart when there are, the job market's square-per-ad figure, then the results image.
  const shotFig = p.figures.shot ? 2 : 0
  const chartFig = p.figures.chart === 'milan-daily' ? (shotFig ? 3 : 2) : 0
  const waffleFig = p.figures.waffle ? Math.max(1, shotFig, chartFig) + 1 : 0
  const resultsFig = Math.max(1, shotFig, chartFig, waffleFig) + 1

  const toc = [
    ['context', t.sections.context],
    ['problem', t.sections.problem],
    ['sources', t.sections.sources],
    ['architecture', t.sections.architecture],
    ['decisions', t.sections.decisions],
    ['results', t.sections.results],
    c.chapter && [c.chapter.id, plain(c.chapter.title), 'toc-chapter'],
    showImprove && ['improve', t.sections.improve],
    ['links', t.sections.links],
  ].filter(Boolean)

  const rf = p.figures.results
  const extLinks = c.links.filter((l) => l.href)

  return (
    <Layout route={route}>
      <div className="wrap case-top">
        <nav className="breadcrumb" aria-label={t.breadcrumbLabel}>
          <ol role="list">
            <li>
              <a href={`${home}#work`}>{t.breadcrumb}</a>
            </li>
            <li aria-current="page">{c.title}</li>
          </ol>
        </nav>
        <div className="grid case-head">
          <div className="case-intro">
            <h1 className="case-title">{c.title}</h1>
            <p className="case-tagline">
              <Inline text={c.tagline} lang={lang} />
            </p>
            <p className="case-lede">
              <Inline text={c.lede} lang={lang} />
            </p>
          </div>
          <dl className="facts">
            <div>
              <dt>{t.facts.kind}</dt>
              <dd>{typo(c.kind, lang)}</dd>
            </div>
            {visible(c.status) && (
              <div>
                <dt>{t.facts.status}</dt>
                <dd>
                  <Inline text={c.status} lang={lang} />
                </dd>
              </div>
            )}
            <div>
              <dt>{t.facts.year}</dt>
              <dd>{p.year}</dd>
            </div>
            <div>
              <dt>{t.facts.stack}</dt>
              <dd>
                {p.stack.map((s) => stackLabel(s, lang)).map((item, i) => (
                  <Fragment key={item}>
                    {i > 0 && <span aria-hidden="true">{'\u00a0·'}</span>}
                    {i > 0 && ' '}
                    <span className="tool">{item}</span>
                  </Fragment>
                ))}
              </dd>
            </div>
            {extLinks.length > 0 && (
              <div>
                <dt>{t.facts.links}</dt>
                <dd>
                  <ul role="list">
                    {extLinks.map((l) => (
                      <li key={l.href}>
                        <A href={l.href} lang={lang}>
                          {typo(l.label, lang)}
                        </A>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </div>
        <div className="key-result">
          {c.cardResult.figure && <span className="big">{typo(c.cardResult.figure, lang)}</span>}
          <div>
            <span className="label">{t.keyResult}</span>
            <p>
              <Inline text={c.cardResult.text} lang={lang} />
            </p>
          </div>
        </div>
        <nav className="toc" aria-labelledby="toc-label">
          <span className="label" id="toc-label">
            {t.onThisPage}
          </span>
          <ol role="list">
            {toc.map(([id, label, cls]) => (
              <li key={id} className={cls}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="wrap case-body">
        <CaseSection id="context" title={t.sections.context}>
          <Prose paras={c.context} lang={lang} />
        </CaseSection>
        <CaseSection id="problem" title={t.sections.problem}>
          <Prose paras={c.problem} lang={lang} />
        </CaseSection>
        <CaseSection id="sources" title={t.sections.sources}>
          <div className="table-wrap sources">
            <table className="data-table">
              <thead>
                <tr>
                  {t.sourcesHead.map((h) => (
                    <th scope="col" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.sources.map(([name, what, size]) => (
                  <tr key={name}>
                    <th scope="row">
                      <Inline text={name} lang={lang} />
                    </th>
                    <td>
                      <Inline text={what} lang={lang} />
                    </td>
                    <td>
                      <Inline text={size} lang={lang} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CaseSection>
        <CaseSection id="architecture" title={t.sections.architecture}>
          <Lineage project={p} lang={lang} figNo={1} />
        </CaseSection>
        <CaseSection id="decisions" title={t.sections.decisions}>
          <Decisions list={c.decisions} lang={lang} />
        </CaseSection>
        <CaseSection id="results" title={t.sections.results}>
          <ul className="results" role="list">
            {c.results.items.filter((r) => visible(r.text)).map((r) => (
              <li key={r.text} className={r.figure ? undefined : 'no-figure'}>
                {r.figure && <span className="big">{typo(r.figure, lang)}</span>}
                <p>
                  <Inline text={r.text} lang={lang} />
                </p>
              </li>
            ))}
          </ul>
          {visible(c.results.limit) && (
            <p className="limit">
              <Inline text={c.results.limit} lang={lang} />
            </p>
          )}
          {shotFig > 0 && (
            <figure className="fig fig--image" style={{ maxWidth: `${p.figures.shot.width + 2}px` }}>
              <div className="fig-frame">
                <Picture
                  name={fileName(p.figures.shot.file)}
                  width={p.figures.shot.width}
                  height={p.figures.shot.height}
                  alt={c.shot.alt}
                  sizes={`(min-width: ${p.figures.shot.width + 2 * 64}px) ${p.figures.shot.width}px, calc(100vw - 40px)`}
                />
              </div>
              <figcaption>
                <span className="fig-n">
                  {FIG}
                  {shotFig}.
                </span>
                <Inline text={c.shot.caption} lang={lang} />
              </figcaption>
            </figure>
          )}
          {chartFig > 0 && <MilanChart lang={lang} caption={c.results.chart.caption} figNo={chartFig} />}
          {waffleFig > 0 && <WaffleFigure lang={lang} f={c.home.waffle} figNo={waffleFig} />}
          <figure className="fig fig--image" style={{ maxWidth: `${rf.width + 2}px` }}>
            <div className="fig-frame">
              <Picture
                name={fileName(rf.file)}
                width={rf.width}
                height={rf.height}
                alt={c.results.figure.alt}
                sizes={`(min-width: 1440px) ${Math.min(rf.width, 1312)}px, calc(100vw - 40px)`}
              />
            </div>
            <figcaption>
              <span className="fig-n">
                {FIG}
                {resultsFig}.
              </span>
              <Inline text={c.results.figure.caption} lang={lang} />
            </figcaption>
          </figure>
        </CaseSection>

        {c.chapter && (
          <section className="chapter" id={c.chapter.id} aria-labelledby={`${c.chapter.id}-title`}>
            <div className="chapter-head">
              <h2 id={`${c.chapter.id}-title`}>
                <Inline text={c.chapter.title} lang={lang} />
              </h2>
            </div>
            <Prose paras={c.chapter.intro} lang={lang} />
            <div className="chapter-decisions">
              <Decisions list={c.chapter.decisions} lang={lang} />
            </div>
            {visible(c.chapter.status) && (
              <div className="chapter-status">
                <span className="label">{t.facts.status}</span>
                <p>
                  <Inline text={c.chapter.status} lang={lang} />
                </p>
              </div>
            )}
          </section>
        )}

        {showImprove && (
          <CaseSection id="improve" title={t.sections.improve}>
            <div className="prose">
              <ul>
                {c.improve.filter(visible).map((x) => (
                  <li key={x}>
                    <Inline text={x} lang={lang} />
                  </li>
                ))}
              </ul>
            </div>
          </CaseSection>
        )}

        <CaseSection id="links" title={t.sections.links}>
          <div className="case-links">
            <ul role="list">
              {c.links.map((l) =>
                l.href ? (
                  <li key={l.href}>
                    <A href={l.href} lang={lang}>
                      {typo(l.label, lang)}
                    </A>
                  </li>
                ) : (
                  <li key={l.text} className="note">
                    <Inline text={l.text} lang={lang} />
                  </li>
                ),
              )}
            </ul>
          </div>
        </CaseSection>

        <nav className="case-next" aria-label={t.next}>
          <a href={workPath(lang, next.slug)}>
            <span className="label">{t.next}</span>
            <span className="next-title">{next[lang].title} →</span>
          </a>
          <a className="all" href={`${home}#work`}>
            {t.allWork}
          </a>
        </nav>
      </div>
    </Layout>
  )
}
