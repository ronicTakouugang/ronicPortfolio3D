// Other projects: a text index on a white band, one row each: the title and its line, the size of
// its data where the app shows one, then the link. No case study, no screenshots.
import { site } from '../content/site.js'
import { others } from '../content/others.js'
import { A } from './Link.jsx'
import { Section } from './Layout.jsx'
import { Inline } from '../lib/inline.jsx'
import { loc, typo } from '../lib/text.js'

export function OtherProjects({ lang }) {
  const o = site[lang].others
  return (
    <Section id="other-projects" title={o.title} intro={o.intro} className="section--others">
      <ul className="others" role="list">
        {others.map((p) => (
          <li className="other" key={p.id}>
            <h3 className="other-title">{loc(p.title, lang)}</h3>
            <p className="other-desc">
              <Inline text={p[lang]} lang={lang} />
            </p>
            {p.count && <p className="other-count">{typo(loc(p.count, lang), lang)}</p>}
            <p className="other-link">
              <A href={p.href} lang={lang}>
                {o.linkLabels[p.linkKind]}
              </A>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
