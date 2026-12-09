// Experience: one job. Role and company, then dates and place, then what I did; from 960 px the dates
// and place move into the left column (site.css).
import { Inline } from '../lib/inline.jsx'
import { visible } from '../lib/text.js'

export function TimelineItem({ job, lang }) {
  return (
    <li className="job grid">
      <h3 className="job-role">
        <Inline text={job.role} lang={lang} />
        <span className="job-company">{job.company}</span>
      </h3>
      <p className="job-when">
        <Inline text={job.dates} lang={lang} />
        {visible(job.place) && (
          <>
            <br />
            <Inline text={job.place} lang={lang} />
          </>
        )}
      </p>
      <ul className="job-did">
        {job.bullets.filter(visible).map((b) => (
          <li key={b}>
            <Inline text={b} lang={lang} />
          </li>
        ))}
      </ul>
    </li>
  )
}
