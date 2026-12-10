// Fig. 1, interactive part: the map, the day readout, the timeline slider and the replay button.
// The map starts as a poster image (the same render, 1 January 2014), fetched at high priority: on a
// desktop or a tall phone it is the largest element of the first screen. The renderer and its 15 KB of
// data load once the figure is in view and the browser is idle, and draw in a worker where the
// browser allows it (see map/client.js); when the reader prefers reduced motion, saves data or has
// little memory, they wait for the first interaction instead.
// The replay follows the clock (a slow device skips days rather than stretching the replay) and
// stops when the figure leaves the screen, the tab is hidden or reduced motion is switched on.
import { Fragment, useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Timeline } from '../components/Timeline.jsx'
import { counts } from '../data/milan.js'
import { ordinals } from '../lib/ordinals.jsx'

const LAST = counts.length - 1
const STEP = 110 // ms per day: 52 days in under six seconds
const DATA_URL = '/data/milan-map.bin'
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }

const clamp = (d) => Math.max(0, Math.min(LAST, d))
const fill = (template, day) => template.replace('{date}', day.date).replace('{count}', day.count)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Readout({ template, day, lang }) {
  return template.split(/(\{date\}|\{count\})/).map((part, i) => {
    if (part === '{date}') return <span key={i}>{ordinals(day.date, lang)}</span>
    if (part === '{count}') return <b key={i}>{day.count}</b>
    return <Fragment key={i}>{part}</Fragment>
  })
}

// days: [{ date, count, form }] with date and count formatted on the server, form 'one' or 'other'.
export default function HeroFigure({ labels, days, howHref, poster, lang }) {
  const [shown, setShown] = useState(LAST)
  const [committed, setCommitted] = useState(LAST)
  const [hovered, setHovered] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [live, setLive] = useState('')
  const [ready, setReady] = useState(false)

  const frameRef = useRef(null)
  const canvasRef = useRef(null)
  const stripRef = useRef(null)
  const mapRef = useRef(null)
  const mountRef = useRef(() => {})
  const shownRef = useRef(LAST)
  const dragRef = useRef(false)

  // The map follows the day shown.
  useEffect(() => {
    shownRef.current = shown
    mapRef.current?.show(shown)
  }, [shown])

  // Load the renderer.
  useEffect(() => {
    const canvas = canvasRef.current
    const frame = frameRef.current
    let cancelled = false
    let started = false
    const mount = () => {
      if (started) return
      started = true
      import('../map/client.js')
        .then(({ openMap }) =>
          openMap(canvas, { url: DATA_URL, counts, day: shownRef.current, onLost: () => setReady(false) }),
        )
        .then((map) => {
          if (cancelled) return map.destroy()
          mapRef.current = map
          map.show(shownRef.current)
          setReady(true)
        })
        .catch(() => {
          started = false // the poster stays; the next interaction tries again
        })
    }
    mountRef.current = mount

    const memory = navigator.deviceMemory
    const lite = reducedMotion() || navigator.connection?.saveData === true || (memory !== undefined && memory <= 2)
    let io = null
    let idle = 0
    if (!lite && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return
          io.disconnect()
          idle = window.requestIdleCallback ? window.requestIdleCallback(mount, { timeout: 1500 }) : setTimeout(mount, 1)
        },
        { rootMargin: '200px 0px' },
      )
      io.observe(frame)
    }
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => mapRef.current?.resize()) : null
    ro?.observe(frame)
    return () => {
      cancelled = true
      io?.disconnect()
      ro?.disconnect()
      if (idle) (window.cancelIdleCallback ?? clearTimeout)(idle)
      mapRef.current?.destroy()
      mapRef.current = null
    }
  }, [])

  // The replay loop.
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let t0 = 0
    const halt = () => {
      cancelAnimationFrame(raf)
      setPlaying(false)
      setCommitted(shownRef.current)
    }
    const tick = (now) => {
      if (!t0) t0 = now
      const d = Math.min(LAST, Math.floor((now - t0) / STEP))
      setShown(d)
      if (d < LAST) {
        raf = requestAnimationFrame(tick)
        return
      }
      setPlaying(false)
      setCommitted(LAST)
      setLive(`${labels.replayDone} ${fill(labels.dayLabel[days[LAST].form], days[LAST])}`)
    }
    raf = requestAnimationFrame(tick)

    const band = frameRef.current?.closest('.hero-fig') ?? frameRef.current
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) halt()
    })
    io.observe(band)
    const onVisibility = () => {
      if (document.hidden) halt()
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => {
      if (motion.matches) halt()
    }
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener?.('change', onMotion)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener?.('change', onMotion)
    }
  }, [playing, labels, days])

  const commit = (d) => {
    const v = clamp(d)
    setCommitted(v)
    setShown(v)
  }
  const stop = () => {
    setPlaying(false)
    setCommitted(shownRef.current)
  }
  const start = () => {
    if (reducedMotion()) return
    mountRef.current()
    setLive('')
    setHovered(-1)
    setShown(0)
    setPlaying(true)
  }

  // The day under the pointer: the bar it is on, or the nearest one.
  const dayAt = (e) => {
    const strip = stripRef.current
    const bar = e.target.closest?.('.tl-day')
    if (bar && strip?.contains(bar)) return Number(bar.dataset.i)
    let best = -1
    let bestDistance = Infinity
    strip?.querySelectorAll('.tl-day').forEach((node, i) => {
      const box = node.getBoundingClientRect()
      const distance = Math.abs((box.left + box.right) / 2 - e.clientX)
      if (distance < bestDistance) {
        bestDistance = distance
        best = i
      }
    })
    return best
  }

  const current = days[committed]
  const sliderProps = {
    role: 'slider',
    tabIndex: 0,
    'aria-label': labels.sliderLabel,
    'aria-valuemin': 1,
    'aria-valuemax': LAST + 1,
    'aria-valuenow': committed + 1,
    'aria-valuetext': fill(labels.dayLabel[current.form], current),
    onFocus: () => mountRef.current(),
    onPointerEnter: () => mountRef.current(),
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse') return
      dragRef.current = true
      e.currentTarget.setPointerCapture?.(e.pointerId)
      if (playing) stop()
      const d = dayAt(e)
      if (d >= 0) setShown(d)
    },
    onPointerMove: (e) => {
      const mouse = e.pointerType === 'mouse'
      if (playing || (!mouse && !dragRef.current)) return
      const d = dayAt(e)
      if (mouse) setHovered(d)
      if (d >= 0) setShown(d)
    },
    onPointerUp: (e) => {
      if (!dragRef.current) return
      dragRef.current = false
      const d = dayAt(e)
      if (d >= 0) commit(d)
    },
    onPointerCancel: () => {
      dragRef.current = false
      setShown(committed)
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== 'mouse') return
      setHovered(-1)
      if (!playing) setShown(committed)
    },
    onClick: (e) => {
      if (playing) stop()
      const d = dayAt(e)
      if (d >= 0) commit(d)
    },
    onKeyDown: (e) => {
      const step = KEYS[e.key]
      if (step === undefined && e.key !== 'Home' && e.key !== 'End') return
      e.preventDefault()
      if (playing) stop()
      commit(e.key === 'Home' ? 0 : e.key === 'End' ? LAST : committed + step)
    },
  }

  const set = (ext) => poster.widths.map((w) => `/images/fig1/${poster.name}-${w}.${ext} ${w}w`).join(', ')
  const mapLabel = committed === LAST ? labels.mapLabel : fill(labels.mapLabelDay[current.form], current)

  return (
    <>
      <div className="fig-map">
        <div className={`map-frame${ready ? ' is-live' : ''}`} ref={frameRef} role="img" aria-label={mapLabel}>
          <picture>
            <source type="image/avif" srcSet={set('avif')} sizes={poster.sizes} />
            <img
              src={`/images/fig1/${poster.name}-${poster.widths[1]}.webp`}
              srcSet={set('webp')}
              sizes={poster.sizes}
              width={poster.width}
              height={poster.height}
              alt=""
              decoding="async"
              fetchpriority="high"
            />
          </picture>
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <ul className="fig-legend" role="list">
          <li>
            <span className="swatch swatch--flag" aria-hidden="true" />
            {labels.legendFlagged}
          </li>
          <li>
            <span className="swatch swatch--col" aria-hidden="true" />
            {labels.legendHeight}
          </li>
          <li className="north" aria-hidden="true">
            {labels.north} ↗
          </li>
        </ul>
      </div>
      <div className="fig-text">
        <p className="fig-readout">
          <Readout template={labels.dayLabel[days[shown].form]} day={days[shown]} lang={lang} />
        </p>
        <Timeline
          labels={labels}
          lang={lang}
          interactive
          selected={shown}
          hovered={hovered}
          sliderProps={sliderProps}
          domRef={stripRef}
        />
      </div>
      <div className="fig-ctl">
        <div className="fig-controls">
          <button className="replay" type="button" onClick={() => (playing ? stop() : start())}>
            <Icon name={playing ? 'stop' : 'play'} />
            <span>{playing ? labels.stop : labels.replay}</span>
          </button>
          <a className="text-link" href={howHref}>
            {labels.howLink} <Icon name="arrow" />
          </a>
        </div>
        <p className="sr-only" aria-live="polite">
          {live}
        </p>
      </div>
    </>
  )
}
