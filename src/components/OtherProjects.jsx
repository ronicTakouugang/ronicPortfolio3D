// Other projects: an index on a white band, a small screenshot, one line and one link each, no case
// study.
import { site } from '../content/site.js'
import { others } from '../content/others.js'
import { A } from './Link.jsx'
import { Picture, Section } from './Layout.jsx'
import { Inline } from '../lib/inline.jsx'
import { loc } from '../lib/text.js'

export function OtherProjects({ lang }) {
  const o = site[lang].others
  return (
    <Section id="other-projects" title={o.title} intro={o.intro} className="section--others">
      <ul className="others" role="list">
        {others.map((p) => (
          <li className="other" key={p.id}>
            <h3 className="other-title">{loc(p.title, lang)}</h3>
            <Picture
              dir="others"
              name={p.id}
              width={640}
              height={400}
              widths={[320, 640]}
              alt={loc(p.shot, lang)}
              sizes="(min-width: 960px) 176px, (min-width: 600px) 208px, 120px"
              className="other-shot"
            />
            <p className="other-desc">
              <Inline text={p[lang]} lang={lang} />
            </p>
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
