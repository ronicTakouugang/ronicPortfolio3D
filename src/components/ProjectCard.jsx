// Selected work: one card per case study. The whole card links to the case study (stretched link on
// the title); the code, app and dashboard links sit above it.
import { site } from '../content/site.js'
import { A } from './Link.jsx'
import { Icon } from './Icon.jsx'
import { Picture, Tags } from './Layout.jsx'
import { Inline } from '../lib/inline.jsx'
import { workPath } from '../lib/routes.js'
import { loc, stackLabel, typo } from '../lib/text.js'

const fileName = (file) => file.replace(/\.\w+$/, '')

export function ProjectCard({ project: p, lang, featured = false }) {
  const c = p[lang]
  const w = site[lang].work
  const href = workPath(lang, p.slug)
  const links = [
    p.links.code && [p.links.code, w.code],
    // liveNote: a warning next to the app link, such as a slow first search on a free host.
    p.links.live && [p.links.live, p.links.liveNote ? `${w.live} (${loc(p.links.liveNote, lang)})` : w.live],
    p.links.dashboard && [p.links.dashboard, w.dashboard],
  ].filter(Boolean)
  return (
    <li className={`card${featured ? ' card--featured' : ''}`}>
      <figure className="card-thumb">
        <Picture
          name={fileName(p.thumb.file)}
          width={p.thumb.width}
          height={p.thumb.height}
          alt={c.thumbAlt}
          sizes={featured ? '(min-width: 960px) 58vw, (min-width: 720px) 100vw, calc(100vw - 40px)' : '(min-width: 720px) 50vw, calc(100vw - 40px)'}
        />
      </figure>
      <div className="card-body">
        <p className="card-meta mono">
          {typo(c.kind, lang)} · {p.year}
        </p>
        <h3 className="card-title">
          <a href={href}>{c.title}</a>
        </h3>
        <p className="card-problem">
          <Inline text={c.tagline} lang={lang} />
        </p>
        <div className="card-result">
          {c.cardResult.figure && <span className="big">{typo(c.cardResult.figure, lang)}</span>}
          <p>
            <Inline text={c.cardResult.text} lang={lang} />
          </p>
        </div>
        <Tags items={p.stack.map((s) => stackLabel(s, lang))} label={site[lang].caseStudy.facts.stack} className="card-stack" />
        {c.chapter && (
          <p className="card-chapter">
            <a href={`${href}#${c.chapter.id}`}>
              {w.chapter} <Icon name="arrow" />
            </a>
          </p>
        )}
        <div className="card-foot">
          <span className="card-cta" aria-hidden="true">
            {w.readCase} <Icon name="arrow" />
          </span>
          {links.length > 0 && (
            <ul className="card-links" role="list">
              {links.map(([url, label]) => (
                <li key={url}>
                  <A href={url} lang={lang}>
                    {typo(label, lang)}
                  </A>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  )
}
