// The interaction contract of Fig. 2, 5 and 6, shared by their islands.
// - The plot is one tab stop: a group whose label says what the arrow keys do.
// - Arrow keys, Home and End walk the records that matter (keys); Escape hides the tooltip.
// - A pointer shows the record under it (pick): hover with a mouse, tap on a touch screen. A tap
//   elsewhere on the page hides it again.
// - A polite live region reads what the keyboard shows.
// The figure draws its own marks: children(shown) gets the record shown, to highlight it.
// A record: { id, tip (what the tooltip shows), text (what the live region says), at(box, el) },
// where at() gives the point to show the tooltip next to, in pixels from the plot's top left corner.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect
const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

export function Plot({ label, keys, pick, className = '', children }) {
  const ref = useRef(null)
  const tipRef = useRef(null)
  const index = useRef(-1)
  const keyboard = useRef(false)
  const [shown, setShown] = useState(null)
  const [live, setLive] = useState('')

  // The tooltip sits above and to the right of its record, flipped to stay inside the plot.
  useIsoLayoutEffect(() => {
    const el = ref.current
    const tip = tipRef.current
    if (!shown || !el || !tip) return
    const box = el.getBoundingClientRect()
    const { x, y } = shown.at(box, el)
    let left = x + 14
    if (left + tip.offsetWidth > box.width) left = Math.max(0, x - 14 - tip.offsetWidth)
    let top = y - tip.offsetHeight - 12
    if (top < 0) top = y + 14
    tip.style.left = `${left}px`
    tip.style.top = `${top}px`
  }, [shown])

  useEffect(() => {
    if (!shown) return
    const away = (e) => {
      if (!ref.current?.contains(e.target)) setShown(null)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [shown])

  const walk = (i) => {
    const n = keys.length
    index.current = (i + n) % n
    keyboard.current = true
    setShown(keys[index.current])
    setLive(keys[index.current].text)
  }
  const point = (e) => {
    const item = pick(e, ref.current.getBoundingClientRect())
    if (item) {
      keyboard.current = false
      setShown(item)
    } else if (!keyboard.current) setShown(null)
  }

  return (
    <>
      <div
        ref={ref}
        className={`plot${className ? ` ${className}` : ''}`}
        role="group"
        aria-label={label}
        tabIndex={0}
        onFocus={(e) => {
          // Keyboard focus only: a tap focuses the plot too, and shows what it tapped.
          if (e.target === e.currentTarget && e.currentTarget.matches(':focus-visible')) walk(Math.max(0, index.current))
        }}
        onBlur={(e) => {
          if (e.target !== e.currentTarget) return
          keyboard.current = false
          setShown(null)
        }}
        onKeyDown={(e) => {
          if (e.key in STEP) walk(index.current < 0 ? 0 : index.current + STEP[e.key])
          else if (e.key === 'Home') walk(0)
          else if (e.key === 'End') walk(keys.length - 1)
          else if (e.key === 'Escape' && shown) setShown(null)
          else return
          e.preventDefault()
        }}
        onPointerMove={(e) => e.pointerType === 'mouse' && point(e)}
        onPointerDown={point}
        onPointerLeave={(e) => e.pointerType === 'mouse' && !keyboard.current && setShown(null)}
      >
        {children(shown)}
        <div ref={tipRef} className={`tip${shown ? ' is-on' : ''}`} aria-hidden="true">
          {shown?.tip}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </>
  )
}
