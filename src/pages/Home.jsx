// Home page: hero (with Fig. 1), selected work (Fig. 2 to 6), other projects, experience (Fig. 7), about
// and contact.
import { site, profiles } from '../content/site.js'
import { findWork } from '../content/work/index.js'
import { dates, counts } from '../data/milan.js'
import { POSTER } from '../data/poster.js'
import { Island, Layout, Picture, Section } from '../components/Layout.jsx'
import { A } from '../components/Link.jsx'
import { MilanTable } from '../components/MilanTable.jsx'
import { OtherProjects } from '../components/OtherProjects.jsx'
import { TimelineItem } from '../components/TimelineItem.jsx'
import { Timeline } from '../components/Timeline.jsx'
import { CareerFigure } from '../components/CareerFigure.jsx'
import { WorkSection } from '../components/Work.jsx'
import HeroFigure from '../islands/HeroFigure.jsx'
import ContactForm from '../islands/ContactForm.jsx'
import CopyEmail from '../islands/CopyEmail.jsx'
import { Inline } from '../lib/inline.jsx'
import { cvFiles } from '../lib/context.js'
import { workPath } from '../lib/routes.js'
import { fmtDate, fmtNum, hasContent, plural, typo, visible } from '../lib/text.js'

// The hero's first column. On a phone it reads: role, Fig. 1's day strip (a static copy that links
// to the figure), the CV as the main action, then the value, availability and links. From 960 px
// the strip is hidden (Fig. 1 sits beside it) and the CV moves under the availability line.
function Hero({ lang }) {
  const s = site[lang]
  const h = s.hero
  const cv = cvFiles(lang)
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="wrap">
        <h1 className="hero-name" id="hero-name">
          {h.name}
        </h1>
        <div className="grid hero-grid">
          <div className="hero-intro">
            <p className="hero-role">{typo(h.role, lang)}</p>
            <div className="hero-teaser">
              <Timeline labels={figureProps(lang).labels} lang={lang} />
              <p className="hero-teaser-cap">
                <Inline text={h.teaser} lang={lang} /> <a href="#fig1">{h.teaserLink}</a>
              </p>
            </div>
            {cv.length > 0 && (
              <div className="hero-cv" role="group" aria-label={h.cvGroup}>
                <span className="hero-cv-label" aria-hidden="true">
                  {h.cvLabel}
                </span>
                {cv.map((file) => (
                  <a key={file.href} href={file.href} type="application/pdf" className="hero-cv-opt">
                    <span className="sr-only">{h.cvLabel} </span>
                    {file.label.split('— ').pop()}
                    <span className="sr-only"> (PDF)</span>
                  </a>
                ))}
              </div>
            )}
            <p className="hero-value">
              <Inline text={h.value} lang={lang} />
            </p>
            <p className="hero-next">
              <Inline text={h.next} lang={lang} /> <Inline text={h.recently} lang={lang} />
            </p>
            <div className="hero-ctas">
              <ul className="hero-links" role="list">
                <li>
                  <a href="#work">{h.primaryCta}</a>
                </li>
                <li>
                  <A href={profiles.linkedin} lang={lang}>
                    LinkedIn
                  </A>
                </li>
                <li>
                  <A href={profiles.github} lang={lang}>
                    GitHub
                  </A>
                </li>
              </ul>
            </div>
          </div>
          <Figure1 lang={lang} />
        </div>
      </div>
    </section>
  )
}

function figureProps(lang) {
  const f = site[lang].hero.figure
  const last = dates.length - 1
  const xmas = dates.indexOf('2013-12-25')
  return {
    lang,
    howHref: workPath(lang, findWork('milan-telecom-anomalies').slug),
    poster: POSTER,
    days: dates.map((iso, i) => ({
      date: fmtDate(iso, lang, f.dateFormat),
      count: fmtNum(counts[i], lang),
      form: plural(counts[i], lang),
    })),
    labels: {
      dayLabel: f.dayLabel,
      mapLabel: f.mapLabel,
      mapLabelDay: f.mapLabelDay,
      replay: f.replay,
      stop: f.stop,
      replayDone: f.replayDone,
      sliderLabel: f.sliderLabel,
      howLink: f.howLink,
      legendFlagged: f.legendFlagged,
      legendHeight: f.legendHeight,
      north: f.north,
      missing: f.missing,
      ticks: f.ticks,
      janNote: `${f.ticks.jan} · ${fmtNum(counts[last], lang)}`,
      xmasNote: `${f.ticks.christmas} · ${fmtNum(counts[xmas], lang)}`,
    },
  }
}

// Fig. 1, in the hero's right column. The title comes first in the page, for screen readers and
// heading navigation; the CSS shows it under the map, so the map sits as high as possible.
function Figure1({ lang }) {
  const f = site[lang].hero.figure
  const props = figureProps(lang)
  return (
    <figure className="hero-fig" id="fig1" aria-labelledby="fig1-title">
      <div className="fig-head">
        <h2 className="fig-headline" id="fig1-title">
          <b className="fig-num">{f.number}.</b> <Inline text={f.headline} lang={lang} />
        </h2>
      </div>
      <Island name="HeroFigure" props={props}>
        <HeroFigure {...props} />
      </Island>
      <figcaption className="fig-foot">
        <p className="fig-detail">
          <Inline text={f.detail} lang={lang} />
        </p>
        <MilanTable
          lang={lang}
          toggle={f.dataToggle}
          caption={f.timelineLabel}
          head={f.dataHead}
          className="fig-data"
        />
      </figcaption>
    </figure>
  )
}

// About: the heading and the bio beside the photo, then the tools. Education is in Fig. 7.
function About({ lang }) {
  const a = site[lang].about
  return (
    <section className="section section--about" id="about" aria-labelledby="about-title">
      <div className="wrap grid about-grid">
        <h2 className="about-title" id="about-title">
          {a.title}
        </h2>
        {a.photo && (
          <Picture
            dir="about"
            name={a.photo.name}
            width={a.photo.width}
            height={a.photo.height}
            widths={[400, 800]}
            alt={a.photoAlt}
            sizes="(min-width: 960px) 312px, 45vw"
            className="about-photo"
          />
        )}
        {hasContent(a.bio) && (
          <div className="about-bio">
            {a.bio.filter(visible).map((p) => (
              <p key={p}>
                <Inline text={p} lang={lang} />
              </p>
            ))}
          </div>
        )}
        <div className="about-skills">
          <h3 className="about-sub">{a.skillsTitle}</h3>
          <dl className="skills">
            {a.skills.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  {g.items.map((item, i) => (
                    <span key={item}>
                      {i > 0 && <span aria-hidden="true">{'\u00a0·'}</span>}
                      {i > 0 && ' '}
                      <span className="tool">{item}</span>
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

const FORM_KEYS = ['title', 'requiredNote', 'name', 'email', 'emailHint', 'message', 'messageHint', 'honeypot', 'submit', 'sending', 'success', 'failure', 'summary']

function Contact({ lang }) {
  const s = site[lang]
  const c = s.contact
  const cv = cvFiles(lang)
  const formT = Object.fromEntries(FORM_KEYS.map((k) => [k, typo(s.form[k], lang)]))
  formT.errors = Object.fromEntries(Object.entries(s.form.errors).map(([k, v]) => [k, typo(v, lang)]))
  const formProps = { t: formT, email: c.email }
  const copyProps = { email: c.email, labels: { copy: c.copy, copied: c.copied, copyFailed: c.copyFailed } }
  return (
    <Section
      id="contact"
      title={c.title}
      intro={<Inline text={c.line} lang={lang} />}
      introClass="contact-line"
      className="section--contact on-deep"
    >
      <div className="grid contact-grid">
        <div className="contact-direct">
          <h3 className="contact-sub">{c.emailLabel}</h3>
          <Island name="CopyEmail" props={copyProps}>
            <CopyEmail {...copyProps} />
          </Island>
          {cv.length > 0 && (
            <div className="contact-cv">
              <h3 className="contact-sub" id="contact-cv-label">
                {s.cv.menuLabel}
              </h3>
              <ul role="list" aria-labelledby="contact-cv-label">
                {cv.map((file) => (
                  <li key={file.href}>
                    <a href={file.href} type="application/pdf">
                      <span>{file.label}</span>
                      <span className="host">{s.cv.format}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="elsewhere">
            <h3 className="contact-sub" id="elsewhere-label">
              {c.elsewhere}
            </h3>
            <ul role="list" aria-labelledby="elsewhere-label">
              {['linkedin', 'github', 'tableau', 'huggingface'].map((k) => (
                <li key={k}>
                  <A href={profiles[k]} lang={lang}>
                    <span>{c.links[k]}</span>
                    <span className="host">{new URL(profiles[k]).hostname.replace(/^www\./, '')}</span>
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="contact-form">
          <noscript>
            <p className="form-noscript">{typo(s.form.noscript, lang)}</p>
          </noscript>
          <Island name="ContactForm" props={formProps}>
            <ContactForm {...formProps} />
          </Island>
        </div>
      </div>
    </Section>
  )
}

export function Home({ route }) {
  const lang = route.lang
  const s = site[lang]
  return (
    <Layout route={route}>
      <Hero lang={lang} />
      <WorkSection lang={lang} />
      <OtherProjects lang={lang} />
      <Section id="experience" title={s.experience.title} className="section--experience on-deep">
        <CareerFigure lang={lang} n={7} />
        <ol className="jobs" role="list">
          {s.experience.items.map((job) => (
            <TimelineItem key={job.company} job={job} lang={lang} />
          ))}
        </ol>
      </Section>
      <About lang={lang} />
      <Contact lang={lang} />
    </Layout>
  )
}
