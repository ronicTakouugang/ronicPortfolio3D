// Home page: hero, Fig. 1, selected work, other projects, experience, about and contact.
import { site, profiles } from '../content/site.js'
import { work, findWork } from '../content/work/index.js'
import { dates, counts } from '../data/milan.js'
import { POSTER } from '../data/poster.js'
import { Island, Layout, Picture, Section } from '../components/Layout.jsx'
import { A } from '../components/Link.jsx'
import { Button } from '../components/Button.jsx'
import { MilanTable } from '../components/MilanTable.jsx'
import { OtherProjects } from '../components/OtherProjects.jsx'
import { ProjectCard } from '../components/ProjectCard.jsx'
import { TimelineItem } from '../components/TimelineItem.jsx'
import HeroFigure from '../islands/HeroFigure.jsx'
import ContactForm from '../islands/ContactForm.jsx'
import CopyEmail from '../islands/CopyEmail.jsx'
import { Inline } from '../lib/inline.jsx'
import { cvFiles } from '../lib/context.js'
import { workPath } from '../lib/routes.js'
import { fmtDate, fmtNum, hasContent, plural, typo, visible } from '../lib/text.js'

function Hero({ lang }) {
  const s = site[lang]
  const h = s.hero
  const cv = cvFiles(lang)
  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="wrap">
        <p className="status mono">
          <span className="dot" aria-hidden="true" />
          <span>
            <Inline text={h.status} lang={lang} />
          </span>
        </p>
        <h1 className="hero-name" id="hero-name">
          {h.name}
        </h1>
        <div className="grid hero-grid">
          <div className="hero-intro">
            <p className="hero-role">{typo(h.role, lang)}</p>
            <p className="hero-value">
              <Inline text={h.value} lang={lang} />
            </p>
            <div className="hero-ctas">
              <Button href="#work" icon="arrow">
                {h.primaryCta}
              </Button>
              <ul className="hero-links" role="list">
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
            {cv.length > 0 && (
              <div className="hero-cv">
                <p className="hero-cv-label mono" id="hero-cv-label">
                  {h.cvGroup}
                </p>
                <ul className="cv-buttons" role="list" aria-labelledby="hero-cv-label">
                  {cv.map((file) => (
                    <li key={file.href}>
                      <Button href={file.href} variant="secondary" icon="down" iconFirst type="application/pdf">
                        {file.label}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="proof">
            <p className="proof-title mono" id="proof-title">
              {h.proofLabel}
            </p>
            <dl aria-labelledby="proof-title">
              {h.proof.map((p) => (
                <div key={p.label}>
                  <dt>{typo(p.label, lang)}</dt>
                  <dd>{typo(p.value, lang)}</dd>
                </div>
              ))}
            </dl>
          </div>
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

function FigureBand({ lang }) {
  const f = site[lang].hero.figure
  const props = figureProps(lang)
  return (
    <section className="fig-band" id="fig1" aria-labelledby="fig1-title">
      <div className="wrap grid">
        <div className="fig-head">
          <p className="fig-num mono">{f.number}</p>
          <h2 className="fig-headline" id="fig1-title">
            <Inline text={f.headline} lang={lang} />
          </h2>
        </div>
        <Island name="HeroFigure" props={props}>
          <HeroFigure {...props} />
        </Island>
        <div className="fig-foot">
          <p className="fig-detail mono">
            <Inline text={f.detail} lang={lang} />
          </p>
          <MilanTable
            lang={lang}
            toggle={f.dataToggle}
            caption={f.timelineLabel}
            head={f.dataHead}
            className="fig-data"
          />
        </div>
      </div>
    </section>
  )
}

function About({ lang }) {
  const a = site[lang].about
  return (
    <Section id="about" title={a.title}>
      <div className="grid about-grid">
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
        <div className="about-edu">
          <h3 className="about-sub">{a.educationTitle}</h3>
          <ul className="edu" role="list">
            {a.education.map((d) => (
              <li key={d.degree}>
                <span className="degree">{typo(d.degree, lang)}</span>
                <span className="school">{typo(d.school, lang)}</span>
                <span className="dates mono">{d.dates}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="about-skills">
          <h3 className="about-sub">{a.skillsTitle}</h3>
          <dl className="skills">
            {a.skills.map((g) => (
              <div key={g.group}>
                <dt className="mono">{g.group}</dt>
                <dd>
                  {g.items.map((item, i) => (
                    <span key={item}>
                      {i > 0 && <span aria-hidden="true"> · </span>}
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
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
    >
      <div className="grid contact-grid">
        <div className="contact-direct">
          <span className="label mono" id="email-label">
            {c.emailLabel}
          </span>
          <Island name="CopyEmail" props={copyProps}>
            <CopyEmail {...copyProps} />
          </Island>
          {cv.length > 0 && (
            <div className="contact-cv">
              <span className="label mono" id="contact-cv-label">
                {s.cv.menuLabel}
              </span>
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
            <span className="label mono" id="elsewhere-label">
              {c.elsewhere}
            </span>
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
      <FigureBand lang={lang} />
      <Section id="work" title={s.work.title} intro={<Inline text={s.work.intro} lang={lang} />}>
        <ol className="work-list" role="list">
          {work.map((p, i) => (
            <ProjectCard key={p.slug} project={p} lang={lang} featured={i === 0} />
          ))}
        </ol>
      </Section>
      <OtherProjects lang={lang} />
      <Section id="experience" title={s.experience.title}>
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
