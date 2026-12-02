// Experience: one job, dates and place on the left, role, company and what I did on the right.
import { Inline } from '../lib/inline.jsx'
import { visible } from '../lib/text.js'

export function TimelineItem({ job, lang }) {
  return (
    <li className="job grid">
      <p className="job-when mono">
        <Inline text={job.dates} lang={lang} />
        {visible(job.place) && (
          <>
            <br />
            <Inline text={job.place} lang={lang} />
          </>
        )}
      </p>
      <div className="job-what">
        <h3 className="job-role">
          <Inline text={job.role} lang={lang} />
          <span className="job-company">{job.company}</span>
        </h3>
        <ul>
          {job.bullets.filter(visible).map((b) => (
            <li key={b}>
              <Inline text={b} lang={lang} />
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}
