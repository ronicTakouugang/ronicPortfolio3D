// Contact form. Sends through the EmailJS REST API (the same service, template and field names as the
// previous site: name, email, message). Fields are checked on submit, then again as they change;
// errors appear under each field and in a summary that takes focus. A hidden honeypot field catches
// bots: when it is filled, the form pretends to succeed and sends nothing.
import { useRef, useState } from 'react'
import { Field } from '../components/Field.jsx'

const ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'
const EMAILJS = {
  service_id: import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
  template_id: import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
  user_id: import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY,
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FIELDS = ['name', 'email', 'message']
const TIMEOUT = 15000

async function send(params) {
  if (!EMAILJS.service_id || !EMAILJS.template_id || !EMAILJS.user_id) throw new Error('EmailJS is not configured')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT)
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...EMAILJS, template_params: params }),
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`EmailJS answered HTTP ${res.status}`)
  } finally {
    clearTimeout(timer)
  }
}

export default function ContactForm({ t, email }) {
  const [errors, setErrors] = useState({})
  const [tried, setTried] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed
  const formRef = useRef(null)
  const summaryRef = useRef(null)

  const check = (key, raw) => {
    const v = String(raw ?? '').trim()
    if (key === 'name') return v ? '' : t.errors.nameRequired
    if (key === 'email') return !v ? t.errors.emailRequired : EMAIL_RE.test(v) ? '' : t.errors.emailInvalid
    if (key === 'message') return !v ? t.errors.messageRequired : v.length < 20 ? t.errors.messageShort : ''
    return ''
  }
  const recheck = (e) => {
    if (!tried) return
    const { name, value } = e.target
    setErrors((prev) => ({ ...prev, [name]: check(name, value) }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const form = formRef.current
    const data = new FormData(form)
    setTried(true)
    if (data.get('website')) {
      form.reset()
      setErrors({})
      setStatus('sent')
      return
    }
    const next = Object.fromEntries(FIELDS.map((key) => [key, check(key, data.get(key))]))
    setErrors(next)
    if (FIELDS.some((key) => next[key])) {
      setStatus('idle')
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setStatus('sending')
    try {
      await send(Object.fromEntries(FIELDS.map((key) => [key, String(data.get(key)).trim()])))
      form.reset()
      setTried(false)
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  const invalid = FIELDS.filter((key) => errors[key])
  const focusField = (key) => (e) => {
    e.preventDefault()
    formRef.current?.elements[key]?.focus()
  }
  const sending = status === 'sending'

  return (
    <>
      <h3 className="form-title">{t.title}</h3>
      <p className="form-note">{t.requiredNote}</p>
      {/* method="dialog": outside a <dialog>, browsers drop a native submission. So before this island
          hydrates, Send does nothing and keeps what was typed, instead of a GET that would put the
          message in the URL and reload the page. */}
      <form className="form" id="contact-form" method="dialog" noValidate ref={formRef} onSubmit={onSubmit}>
        <div className="form-summary" ref={summaryRef} tabIndex={-1} hidden={invalid.length === 0}>
          <h4>{t.summary}</h4>
          <ul>
            {invalid.map((key) => (
              <li key={key}>
                <a href={`#f-${key}`} onClick={focusField(key)}>
                  {errors[key]}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <Field id="name" label={t.name} error={errors.name} autoComplete="name" maxLength={120} onBlur={recheck} onInput={recheck} />
        <Field
          id="email"
          label={t.email}
          hint={t.emailHint}
          error={errors.email}
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          autoCapitalize="off"
          maxLength={254}
          onBlur={recheck}
          onInput={recheck}
        />
        <Field
          id="message"
          label={t.message}
          hint={t.messageHint}
          error={errors.message}
          area
          maxLength={5000}
          onBlur={recheck}
          onInput={recheck}
        />
        <div className="hp" aria-hidden="true">
          <label htmlFor="f-website">{t.honeypot}</label>
          <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="form-actions">
          {/* aria-disabled rather than disabled: a disabled button drops keyboard focus to the page. */}
          <button className="btn btn-primary" type="submit" aria-disabled={sending || undefined}>
            {sending ? t.sending : t.submit}
          </button>
          <p className={`form-status${status === 'sent' ? ' is-ok' : status === 'failed' ? ' is-error' : ''}`} role="status">
            {status === 'sent' && t.success}
            {status === 'failed' && (
              <>
                {t.failure} <a href={`mailto:${email}`}>{email}</a>.
              </>
            )}
          </p>
        </div>
      </form>
    </>
  )
}
