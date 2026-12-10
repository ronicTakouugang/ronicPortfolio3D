// Fig. 7, Experience: the jobs, the courses of study, the internship ahead and when I can start, on
// one time axis from January 2022 to the end of 2027. Built from the dates in content/site.js: the
// jobs by month (span, inclusive), the degrees by year, from one year mark to the next (years; an
// open end runs to the build date). Drawn as static rows (RowChart), with the numbers in a table.
import { site } from '../content/site.js'
import { RowChart } from './RowChart.jsx'
import { DataTable } from './DataTable.jsx'
import { Inline } from '../lib/inline.jsx'
import { typo } from '../lib/text.js'

const START = Date.UTC(2022, 0, 1)
// The axis runs a quarter past 2027, so the open-ended availability mark and its arrowhead stay inside.
const END = Date.UTC(2028, 3, 1)
const OPEN_END = Date.UTC(2028, 0, 1)
const at = (t) => (t - START) / (END - START)
const month = (ym, after = false) => {
  const [y, m] = ym.split('-').map(Number)
  return Date.UTC(y, m - 1 + (after ? 1 : 0), 1)
}
// The internship and availability, from the hero's sentence (site.js, hero.next).
const CHAUMET = ['2027-03', '2027-08']
const AVAILABLE = '2027-09'
// "Now": the build date. The page is prerendered and this component ships no script.
const NOW = Date.now()

export function CareerFigure({ lang, n }) {
  const s = site[lang]
  const f = s.experience.fig
  const now = NOW
  const span = (x0, x1, extra = {}) => ({ kind: 'span', x0: at(x0), x1: at(x1), ...extra })

  const jobs = [...s.experience.items].sort((a, b) => a.span[0].localeCompare(b.span[0]))
  const study = [...s.about.education].sort((a, b) => a.years[0] - b.years[0])

  const rows = [
    { key: 'g-work', group: f.work },
    ...jobs.map((j) => ({
      key: j.company,
      label: <b>{j.company}</b>,
      sub: typo(j.dates, lang),
      mark: span(month(j.span[0]), month(j.span[1], true)),
      className: 'is-job',
    })),
    {
      key: 'chaumet',
      label: <b>{typo(f.chaumet.label, lang)}</b>,
      sub: typo(f.chaumet.dates, lang),
      mark: span(month(CHAUMET[0]), month(CHAUMET[1], true)),
      className: 'is-job is-ahead',
    },
    {
      key: 'available',
      label: <b>{typo(f.available.label, lang)}</b>,
      sub: typo(f.available.dates, lang),
      mark: span(month(AVAILABLE), OPEN_END, { open: true }),
      className: 'is-ahead is-subject',
    },
    { key: 'g-study', group: f.studies },
    ...study.map((d) => ({
      key: d.degree,
      label: <b>{typo(d.short, lang)}</b>,
      sub: typo(d.dates, lang),
      mark: span(Date.UTC(d.years[0], 0, 1), d.years[1] ? Date.UTC(d.years[1], 0, 1) : now),
      className: 'is-study',
    })),
  ]
  const ticks = [2022, 2023, 2024, 2025, 2026, 2027, 2028].map((y) => ({ at: at(Date.UTC(y, 0, 1)), label: String(y), sparse: y % 2 === 1 }))

  const tableRows = [
    ...jobs.map((j) => [typo(j.role, lang), j.company, typo(j.dates, lang)]),
    [typo(f.chaumet.label, lang), 'Maison Chaumet', typo(f.chaumet.dates, lang)],
    [typo(f.available.label, lang), '', typo(f.available.dates, lang)],
    ...study.map((d) => [typo(d.degree, lang), typo(d.school, lang), typo(d.dates, lang)]),
  ]

  return (
    <figure className="proj-fig career-fig" aria-labelledby={`fig${n}-title`}>
      <h3 className="career-headline" id={`fig${n}-title`}>
        <b className="fig-num">Fig.{' '}{n}.</b> {typo(f.headline, lang)}
      </h3>
      <RowChart className="rc--time" rows={rows} ticks={ticks} now={{ at: at(now), label: f.now }} />
      <figcaption className="proj-fig-foot">
        <p className="fig-cap">
          <Inline text={f.caption} lang={lang} />
        </p>
        <DataTable
          toggle={s.work.dataToggle}
          caption={typo(f.table.caption, lang)}
          head={f.table.head.map((label) => ({ label, num: false }))}
          rows={tableRows}
        />
      </figcaption>
    </figure>
  )
}
