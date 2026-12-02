// Page building blocks: Island, Section, Tags, Picture, Footer and the page Layout.
import { site, profiles } from '../content/site.js'
import { A } from './Link.jsx'
import Header from '../islands/Header.jsx'
import { headerProps } from '../lib/header.js'

const YEAR = new Date().getFullYear()

// A component that hydrates in the browser (see src/entry-client.jsx). Its props travel as JSON in
// data-props. when="load" hydrates at once; the default waits until the island nears the viewport.
// The wrapper has display: contents, so it does not change the layout; as="span" for inline places.
export function Island({ name, props, when, as: Tag = 'div', children }) {
  return (
    <Tag className="island" data-island={name} data-when={when} data-props={JSON.stringify(props)}>
      {children}
    </Tag>
  )
}

export function Section({ id, title, intro, introClass = 'section-intro', className = '', children }) {
  return (
    <section className={`section${className ? ` ${className}` : ''}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="grid section-head">
          <h2 className="section-title" id={`${id}-title`}>
            {title}
          </h2>
          {intro && <p className={introClass}>{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

// Tags: a project's stack as short mono labels separated by dots.
export function Tags({ items, label, className = '' }) {
  return (
    <p className={`tags mono${className ? ` ${className}` : ''}`}>
      {label && <span className="sr-only">{label}: </span>}
      {items.map((item, i) => (
        <span key={item}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          {item}
        </span>
      ))}
    </p>
  )
}

// <picture> with AVIF and WebP at half and full width: /images/<dir>/<name>-<width>.(avif|webp).
export function Picture({ dir = 'work', name, width, height, widths, alt, sizes, eager = false, className }) {
  const list = widths ?? [Math.round(width / 2), width]
  const set = (ext) => list.map((w) => `/images/${dir}/${name}-${w}.${ext} ${w}w`).join(', ')
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={`/images/${dir}/${name}-${list[list.length - 1]}.webp`}
        srcSet={set('webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  )
}

export function Footer({ lang }) {
  const s = site[lang]
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="mono">
          © {YEAR} {s.hero.name}
        </p>
        <ul role="list">
          <li>
            <A href={profiles.source} lang={lang}>
              {s.footer.source}
            </A>
          </li>
          <li>
            <a href="#top">{s.footer.top}</a>
          </li>
        </ul>
      </div>
    </footer>
  )
}

export function Layout({ route, children }) {
  const s = site[route.lang]
  const props = headerProps(route)
  return (
    <>
      <a className="skip" href="#main">
        {s.a11y.skip}
      </a>
      <Island name="Header" props={props} when="load">
        <Header {...props} />
      </Island>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer lang={route.lang} />
    </>
  )
}
