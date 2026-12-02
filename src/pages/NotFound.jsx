// 404 page, in both languages: one file serves every unknown address, French first.
import { site } from '../content/site.js'
import { Island, Layout } from '../components/Layout.jsx'
import { Button } from '../components/Button.jsx'
import RequestedPath from '../islands/RequestedPath.jsx'
import { homePath } from '../lib/routes.js'
import { typo } from '../lib/text.js'

function Block({ lang, heading: Heading }) {
  const n = site[lang].notFound
  const home = homePath(lang)
  return (
    <div className="nf-block" lang={lang}>
      <Heading className="nf-title">{n.title}</Heading>
      <p className="nf-body">{typo(n.body, lang)}</p>
      <ul className="nf-links" role="list">
        <li>
          <Button href={home}>{n.links.home}</Button>
        </li>
        <li>
          <Button href={`${home}#work`} variant="secondary">
            {n.links.work}
          </Button>
        </li>
        <li>
          <Button href={`${home}#contact`} variant="secondary">
            {n.links.contact}
          </Button>
        </li>
      </ul>
    </div>
  )
}

export function NotFound({ route }) {
  const props = { fallback: '/…' }
  return (
    <Layout route={route}>
      <div className="wrap nf">
        <p className="nf-code mono">{site.fr.notFound.code}</p>
        <div className="grid nf-grid">
          <Block lang="fr" heading="h1" />
          <Block lang="en" heading="h2" />
        </div>
        <pre className="nf-query" aria-hidden="true">
          {"SELECT * FROM pages WHERE path = '"}
          <Island name="RequestedPath" props={props} as="span">
            <RequestedPath {...props} />
          </Island>
          {"';\n"}
          <span className="c">-- 0 rows</span>
        </pre>
      </div>
    </Layout>
  )
}
