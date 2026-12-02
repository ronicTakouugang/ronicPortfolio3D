// The email address as a mailto link, with a button that copies it. If the clipboard is not
// available, the address is selected so it can be copied by hand.
import { useEffect, useRef, useState } from 'react'

export default function CopyEmail({ email, labels }) {
  const [state, setState] = useState('') // '' | copied | failed
  const linkRef = useRef(null)

  useEffect(() => {
    if (!state) return
    const timer = setTimeout(() => setState(''), 2500)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(email)
      setState('copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(linkRef.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setState('failed')
    }
  }

  return (
    <div className="email-row">
      <a className="email-value" id="email-value" href={`mailto:${email}`} ref={linkRef}>
        {email}
      </a>
      <button className="copy-btn" type="button" onClick={copy} aria-describedby="email-value">
        {labels.copy}
      </button>
      <span className="copy-status" role="status">
        {state === 'copied' ? labels.copied : state === 'failed' ? labels.copyFailed : ''}
      </span>
    </div>
  )
}
