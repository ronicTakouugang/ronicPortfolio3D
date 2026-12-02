// Site header: wordmark, main navigation, CV menu, language switch and, below 960 px, a menu button.
// Without JavaScript the navigation is shown open (see .no-js in the CSS) and the CV menu, a
// <details> element, still works.
import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon.jsx'

const LANGS = ['fr', 'en']

export default function Header({ lang, name, homeHref, nav, cv, alt, a11y }) {
  const [open, setOpen] = useState(false)
  const menuBtn = useRef(null)
  const navRef = useRef(null)
  const cvMenu = useRef(null)

  // Escape closes whichever menu is open and returns focus to its button; a click outside closes
  // the CV menu.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      const details = cvMenu.current
      if (details?.open) {
        details.open = false
        details.querySelector('summary')?.focus()
      } else if (open) {
        setOpen(false)
        menuBtn.current?.focus()
      }
    }
    const onPointer = (e) => {
      const details = cvMenu.current
      if (details?.open && !details.contains(e.target)) details.open = false
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) requestAnimationFrame(() => navRef.current?.querySelector('a')?.focus())
  }
  const closeOnLink = (e) => {
    if (e.target.closest('a')) setOpen(false)
  }

  const cvLabel = (
    <>
      <Icon name="down" />
      {cv.label} <span className="fmt">{cv.format}</span>
    </>
  )

  return (
    <header className="site-header" id="top">
      <div className="wrap">
        <a className="wordmark" href={homeHref}>
          {name}
        </a>
        <nav
          className={`nav${open ? ' is-open' : ''}`}
          id="site-nav"
          aria-label={a11y.mainNav}
          ref={navRef}
          onClick={closeOnLink}
        >
          <ul role="list">
            {nav.map((item) => (
              <li key={item.id}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
            {cv.files.map((file) => (
              <li className="nav-cv" key={file.href}>
                <a className="btn-cv" href={file.href} type="application/pdf">
                  <Icon name="down" />
                  {file.label} <span className="fmt">{cv.format}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="tools">
          {cv.files.length > 0 && (
            <details className="cv-menu" ref={cvMenu}>
              <summary className="btn-cv">
                {cvLabel}
              </summary>
              <ul className="cv-list" role="list">
                {cv.files.map((file) => (
                  <li key={file.href}>
                    <a href={file.href} type="application/pdf">
                      {file.label} <span className="fmt">{cv.format}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="lang">
            {LANGS.map((l) =>
              l === lang ? (
                <span key={l} aria-current="true" lang={l}>
                  {l.toUpperCase()}
                </span>
              ) : (
                <a key={l} href={alt} hrefLang={l} lang={l}>
                  {l.toUpperCase()}
                  <span className="sr-only"> – {a11y.langSwitchLabel}</span>
                </a>
              ),
            )}
          </div>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="site-nav"
            ref={menuBtn}
            onClick={toggle}
          >
            <Icon name={open ? 'close' : 'menu'} />
            <span className="menu-label">{open ? a11y.closeMenu : a11y.menu}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
