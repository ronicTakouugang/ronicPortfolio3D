// Figures for the design-pass mockups, drawn from window.DATA (assets/data.js). Plain JS, no library.
// Every figure follows the same contract:
// - colours come from CSS custom properties on the figure, so one figure works on paper and on deep;
// - it is drawn at its real width in CSS pixels, so its text keeps its CSS size on a phone; it is drawn
//   again when that width changes;
// - pointer: a tooltip on hover or tap; keyboard: the plot is one tab stop, arrow keys move between the
//   records that matter, Escape hides the tooltip; a polite live region says what is shown;
// - the numbers are also in a table under the figure (assets/tables.js, from the same data).
;(function () {
  const D = window.DATA
  const NS = 'http://www.w3.org/2000/svg'

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag)
    for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null) node.setAttribute(k, v)
    if (parent) parent.appendChild(node)
    return node
  }
  function html(tag, attrs, parent, text) {
    const node = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v)
    if (text !== undefined) node.textContent = text
    if (parent) parent.appendChild(node)
    return node
  }
  function text(attrs, parent, content) {
    const t = el('text', attrs, parent)
    t.textContent = content
    return t
  }
  const css = (node, name) => getComputedStyle(node).getPropertyValue(name).trim()
  const eur = (v) => '€' + Math.round(v).toLocaleString('en-GB')
  const eur2 = (v) => '€' + v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const int = (v) => Math.round(v).toLocaleString('en-GB')
  const day = (iso, opts = { day: 'numeric', month: 'short' }) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' })
  const range = (a, b) => `${day(a)} – ${day(b, { day: 'numeric', month: 'short', year: 'numeric' })}`

  // Draw at the host's width in CSS pixels; draw again when that width changes.
  function sized(host, draw) {
    let last = 0
    const run = () => {
      const w = Math.floor(host.getBoundingClientRect().width)
      if (!w || Math.abs(w - last) < 2) return
      last = w
      host.replaceChildren()
      draw(w)
    }
    run()
    new ResizeObserver(run).observe(host)
  }

  // ------------------------------------------------------------------ interaction contract
  // plot: the element that takes focus (an <svg> or a wrapper); at(i) returns the i-th record the arrow
  // keys walk through: { text, tip, pos() }, pos in the wrapper's CSS pixels.
  function interact(fig, plot, { label, count, at, onShow, onHide }) {
    const wrap = plot.parentNode
    wrap.classList.add('plot')
    const tip = html('div', { class: 'tip', 'aria-hidden': 'true' }, wrap)
    const live = fig.querySelector(':scope > .live') || html('p', { class: 'sr-only live', 'aria-live': 'polite' }, fig)
    plot.setAttribute('tabindex', '0')
    plot.setAttribute('role', 'group')
    plot.setAttribute('aria-label', label)
    let index = -1

    function place(x, y) {
      const w = wrap.clientWidth
      tip.style.left = '0px'
      tip.style.top = '0px'
      const tw = tip.offsetWidth
      const th = tip.offsetHeight
      let left = x + 14
      if (left + tw > w) left = Math.max(0, x - 14 - tw)
      let top = y - th - 12
      if (top < 0) top = y + 14
      tip.style.left = `${left}px`
      tip.style.top = `${top}px`
    }
    function showItem(item, announce) {
      tip.innerHTML = item.tip
      tip.classList.add('on')
      const p = item.pos()
      place(p.x, p.y)
      if (announce) live.textContent = item.text
      onShow && onShow(item)
    }
    function hide() {
      tip.classList.remove('on')
      onHide && onHide()
    }
    plot.addEventListener('focus', () => {
      if (index < 0) index = 0
      showItem(at(index), true)
    })
    plot.addEventListener('blur', hide)
    plot.addEventListener('keydown', (e) => {
      const n = count()
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
      if (e.key in keys) index = (index + keys[e.key] + n) % n
      else if (e.key === 'Home') index = 0
      else if (e.key === 'End') index = n - 1
      else if (e.key === 'Escape') return hide()
      else return
      e.preventDefault()
      showItem(at(index), true)
    })
    plot.addEventListener('pointerleave', () => document.activeElement !== plot && hide())
    return {
      show: (item) => showItem(item, false),
      hide: () => document.activeElement !== plot && hide(),
    }
  }

  // hover with a mouse; tap or drag on a touch screen
  function onPoint(node, fn) {
    node.addEventListener('pointermove', fn)
    node.addEventListener('pointerdown', fn)
  }
  function pointerPos(e, wrap) {
    const r = wrap.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  // Position of an SVG point (viewBox units) in the wrapper's CSS pixels.
  function svgPos(svg, x, y) {
    const m = svg.getScreenCTM()
    const r = svg.parentNode.getBoundingClientRect()
    return { x: m.a * x + m.c * y + m.e - r.left, y: m.b * x + m.d * y + m.f - r.top }
  }
  // Position of an element's top centre in the wrapper's CSS pixels.
  function boxPos(node, wrap, dy = 0) {
    const r = node.getBoundingClientRect()
    const g = wrap.getBoundingClientRect()
    return { x: r.left - g.left + r.width / 2, y: r.top - g.top + dy }
  }

  // ------------------------------------------------------------------ Fig. 1 day bars (Milan)
  function milanDays(fig, { height = 64 } = {}) {
    const { dates, counts } = D.milan
    const host = fig.querySelector('[data-plot]')
    const max = Math.max(...counts)
    sized(host, (W) => {
      const H = height
      const svg = el('svg', { viewBox: `0 0 ${W} ${H + 18}`, width: W, height: H + 18, class: 'svg' }, host)
      // the 10 missing days (11 to 20 December) keep their place on the time axis
      const t0 = Date.parse('2013-11-01')
      const span = (Date.parse('2014-01-01') - t0) / 864e5
      const step = W / (span + 1)
      const xOf = (iso) => ((Date.parse(iso) - t0) / 864e5) * step
      const hOf = (v) => (v ? Math.max(1.5, (v / max) * H) : 0)
      const bars = dates.map((iso, i) =>
        el('rect', { x: xOf(iso) + 0.5, y: H - hOf(counts[i]), width: Math.max(1, step - 1), height: hOf(counts[i]), rx: 0.5, fill: i === dates.length - 1 ? css(fig, '--signal') : css(fig, '--data-3') }, svg),
      )
      el('rect', { x: xOf('2013-12-11'), y: H - 10, width: step * 10, height: 10, fill: 'none', stroke: css(fig, '--ink-3'), 'stroke-dasharray': '2 3', 'stroke-width': 1 }, svg)
      el('line', { x1: 0, x2: W, y1: H + 0.5, y2: H + 0.5, stroke: css(fig, '--axis'), 'stroke-width': 1 }, svg)
      for (const [iso, label, anchor] of [['2013-11-01', '1 Nov', 'start'], ['2013-12-01', '1 Dec', 'middle'], ['2013-12-11', 'no export', 'start'], ['2014-01-01', '1 Jan', 'end']]) {
        text({ x: iso === '2014-01-01' ? W : xOf(iso) + (iso === '2013-12-11' ? 2 : 0), y: H + 14, 'text-anchor': anchor, class: 'tick' }, svg, label)
      }
      const long = (iso) => day(iso, { day: 'numeric', month: 'long', year: 'numeric' })
      const zones = (v) => `${int(v)} ${v === 1 ? 'zone' : 'zones'} flagged`
      const items = dates.map((iso, i) => ({
        i,
        text: `${long(iso)}: ${zones(counts[i])}`,
        tip: `<b>${long(iso)}</b><span>${zones(counts[i])}</span>`,
        pos: () => svgPos(svg, xOf(iso) + step / 2, H - hOf(counts[i])),
      }))
      let active = -1
      const ui = interact(fig, svg, {
        label: 'Zones flagged per day, 1 November 2013 to 1 January 2014. Use the arrow keys to read each day.',
        count: () => items.length,
        at: (i) => items[i],
        onShow: (item) => {
          if (active >= 0) bars[active].setAttribute('stroke', 'none')
          active = item.i
          bars[active].setAttribute('stroke', css(fig, '--ink'))
          bars[active].setAttribute('stroke-width', 1.5)
        },
        onHide: () => active >= 0 && bars[active].setAttribute('stroke', 'none'),
      })
      onPoint(svg, (e) => {
        const x = pointerPos(e, host).x
        let best = 0
        dates.forEach((iso, i) => {
          if (Math.abs(xOf(iso) + step / 2 - x) < Math.abs(xOf(dates[best]) + step / 2 - x)) best = i
        })
        ui.show(items[best])
      })
    })
  }

  // ------------------------------------------------------------------ Toit & Trajet
  // Average commute (the project's weighted time: transit plus the walk), in five classes. The 60-minute
  // rule is inclusive (Goussainville, at 60.0, is one of the 48). Near is strong, far recedes.
  const timeClass = (t) => (t === null ? -1 : t < 30 ? 4 : t < 45 ? 3 : t <= 60 ? 2 : t < 90 ? 1 : 0)

  function verdict(c) {
    if (c.in) return 'One of the 48'
    if (!c.en) return 'No energy data for studios here'
    if (!c.ok) return 'Rent above a third of income'
    if (c.t === null) return 'Not reachable by transit'
    return 'Over 60 minutes on average'
  }
  function toitTip(c) {
    return (
      `<b>${c.n} <i>(${c.dep})</i></b>` +
      (c.en ? `<span class="big">${eur(c.reste)} left per month</span>` : `<span class="big">${eur(c.reste)} before energy</span>`) +
      `<span>Rent ${eur(c.loyer)}${c.en ? ` · energy ${eur(c.energie)}` : ''} · ${c.t === null ? 'no transit route' : `${Math.round(c.t)} min`}</span>` +
      `<span class="verdict${c.in ? ' yes' : ''}">${verdict(c)}</span>`
    )
  }
  function toitText(c, rank) {
    return `${rank ? `${rank} of 48. ` : ''}${c.n}, ${c.dep}: ${eur(c.reste)} left per month, rent ${eur(c.loyer)}, ${c.t === null ? 'no transit route' : `${Math.round(c.t)} minutes`}. ${verdict(c)}.`
  }

  // dots: one dot per commune at its centre, instead of its outline
  function toitMap(fig, { dots = false } = {}) {
    const T = D.toit
    const host = fig.querySelector('[data-plot]')
    const communes = T.communes.filter((c) => c.reste !== undefined)
    const byCode = new Map(communes.map((c) => [c.c, c]))
    const the48 = communes.filter((c) => c.in).sort((a, b) => b.reste - a.reste)
    sized(host, (w) => {
      const k = w / T.w // CSS pixels per map unit
      const u = (px) => px / k // a length in CSS pixels, in map units
      const svg = el('svg', { viewBox: `0 0 ${T.w} ${T.h}`, width: w, height: Math.round(T.h * k), class: 'svg map' }, host)
      const fills = [1, 2, 3, 4, 5].map((n) => css(fig, `--data-${n}`))
      const na = css(fig, '--data-na')
      const signal = css(fig, '--signal')
      const bg = css(fig, '--plot-bg')
      const ink = css(fig, '--ink')
      const dotR = Math.max(3.6, u(1.5))
      const bigR = Math.max(6.2, u(2.8))
      const g = el('g', {}, svg)
      if (!dots) {
        el('path', { d: T.idf, fill: na }, g)
        for (const c of communes) {
          const n = timeClass(c.t)
          el('path', { d: c.d, fill: c.in ? signal : n < 0 ? na : fills[n], stroke: bg, 'stroke-width': 0.7, 'stroke-linejoin': 'round', 'data-c': c.c }, g)
        }
      } else {
        el('path', { d: T.idf, fill: 'none', stroke: css(fig, '--line'), 'stroke-width': u(1) }, g)
        for (const c of communes) {
          if (c.in) continue
          const n = timeClass(c.t)
          const look = n >= 0 ? { fill: fills[n] } : { fill: 'none', stroke: css(fig, '--ink-3'), 'stroke-width': u(0.8) }
          el('circle', { cx: c.x, cy: c.y, r: dotR, ...look, 'data-c': c.c }, g)
        }
        for (const c of the48) el('circle', { cx: c.x, cy: c.y, r: bigR, fill: signal, stroke: bg, 'stroke-width': u(1.2), 'data-c': c.c }, g)
      }
      // the two places of the scenario
      const fs = w >= 600 ? 15 : 13
      const poles = [['La Défense', ...T.poles['La Defense'], 'end'], ['Université Paris 8', ...T.poles['Universite Paris 8'], 'start']]
      for (const [name, x, y, anchor] of poles) {
        el('circle', { cx: x, cy: y, r: u(6), fill: bg, stroke: ink, 'stroke-width': u(2), 'pointer-events': 'none' }, svg)
        el('circle', { cx: x, cy: y, r: u(2), fill: ink, 'pointer-events': 'none' }, svg)
        text({ x: x + (anchor === 'end' ? -u(10) : u(10)), y: y + (anchor === 'end' ? u(19) : -u(9)), 'text-anchor': anchor, class: 'map-label', style: `font-size:${u(fs)}px;stroke-width:${u(4)}px` }, svg, name)
      }
      const ring = el('circle', { r: 0, fill: 'none', stroke: ink, 'stroke-width': u(2), 'pointer-events': 'none' }, svg)
      const outline = el('path', { d: '', fill: 'none', stroke: ink, 'stroke-width': u(2), 'stroke-linejoin': 'round', 'pointer-events': 'none' }, svg)

      const item = (c, rank) => ({ c, text: toitText(c, rank), tip: toitTip(c), pos: () => svgPos(svg, c.x, c.y) })
      const ui = interact(fig, svg, {
        label: 'Map of the 1,285 communes of Île-de-France for this scenario. The arrow keys go through the 48 communes that pass both tests, from the most money left to the least.',
        count: () => the48.length,
        at: (i) => item(the48[i], i + 1),
        onShow: ({ c }) => {
          if (dots) {
            ring.setAttribute('cx', c.x)
            ring.setAttribute('cy', c.y)
            ring.setAttribute('r', (c.in ? bigR : dotR) + u(3.5))
          } else outline.setAttribute('d', c.d)
        },
        onHide: () => {
          ring.setAttribute('r', 0)
          outline.setAttribute('d', '')
        },
      })
      onPoint(svg, (e) => {
        let c = e.target.dataset && byCode.get(e.target.dataset.c)
        if (!c && dots) {
          // nearest dot within 14 px
          const p = pointerPos(e, host)
          let bd = u(14) ** 2
          for (const d of communes) {
            const dd = (d.x - p.x / k) ** 2 + (d.y - p.y / k) ** 2
            if (dd < bd) {
              bd = dd
              c = d
            }
          }
        }
        if (c) ui.show(item(c))
        else ui.hide()
      })
    })
  }

  function toitLegend(fig, host, { dots = false } = {}) {
    const ul = html('ul', { class: 'legend', role: 'list' }, host)
    const add = (style, label, cls) => {
      const li = html('li', {}, ul)
      html('span', { class: cls, style }, li)
      html('span', {}, li, label)
    }
    add(`background:${css(fig, '--signal')}`, 'The 48', dots ? 'sw dot big' : 'sw')
    ;['under 30 min', '30 to 45', '45 to 60', '60 to 90', '90 or more'].forEach((label, i) => add(`background:${css(fig, `--data-${5 - i}`)}`, label, dots ? 'sw dot' : 'sw'))
    if (dots) add(`box-shadow:inset 0 0 0 1px ${css(fig, '--ink-3')}`, 'no transit route', 'sw dot')
    else add(`background:${css(fig, '--data-na')}`, 'no transit route', 'sw na')
  }

  // ------------------------------------------------------------------ Job market (README numbers)
  const share = (ads) => Math.round((ads / D.job.total) * 100)

  function jobBars(fig) {
    const J = D.job
    const host = fig.querySelector('[data-plot]')
    const n = J.sources.length
    sized(host, (W) => {
      // wide: two panels side by side, sharing the row labels; narrow: one above the other
      const wide = W >= 620
      const row = wide ? 56 : 52
      const A = wide ? { x0: 128, x1: 128 + (W - 128) * 0.42, y: 30 } : { x0: 0, x1: W - 52, y: 30 }
      const B = wide ? { x0: A.x1 + 44, x1: W - 8, y: 30 } : { x0: 0, x1: W - 8, y: A.y + n * row + 44 }
      const H = B.y + n * row + 22
      const bar = wide ? { dy: 6, h: 22 } : { dy: 22, h: 18 }
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'svg' }, host)
      const xA = (v) => A.x0 + (v / 5000) * (A.x1 - A.x0)
      const xB = (v) => B.x0 + (v / 5000) * (B.x1 - B.x0)
      for (const v of [0, 1000, 2000, 3000, 4000, 5000]) {
        el('line', { x1: xB(v), x2: xB(v), y1: B.y, y2: B.y + n * row - 4, stroke: css(fig, '--hair'), 'stroke-width': 1 }, svg)
        text({ x: xB(v), y: B.y + n * row + 14, 'text-anchor': v === 0 ? 'start' : v === 5000 ? 'end' : 'middle', class: 'tick' }, svg, v ? `${v / 1000}k` : '0')
      }
      text({ x: A.x0, y: A.y - 14, class: 'head' }, svg, 'Ads after deduplication')
      text({ x: B.x0, y: B.y - 14, class: 'head' }, svg, wide ? 'Description the search returns, in characters' : 'Description returned, in characters')
      const marks = J.sources.map(([name, ads, chars, note], i) => {
        const yA = A.y + i * row
        const yB = B.y + i * row
        text({ x: 0, y: wide ? yA + 21 : yA + 14, class: 'row-label' }, svg, name)
        if (!wide) text({ x: 0, y: yB + 14, class: 'row-label' }, svg, name)
        const mid = bar.dy + bar.h / 2 + 5
        el('rect', { x: A.x0, y: yA + bar.dy, width: xA(ads) - A.x0, height: bar.h, rx: 2, fill: css(fig, '--data-3') }, svg)
        text({ x: xA(ads) + 6, y: yA + mid, class: 'value' }, svg, int(ads))
        const full = chars >= 5000
        el('rect', {
          x: B.x0, y: yB + bar.dy, width: xB(chars) - B.x0, height: bar.h, rx: 2,
          fill: full ? 'none' : css(fig, '--signal'), stroke: full ? css(fig, '--ink-3') : 'none', 'stroke-dasharray': full ? '4 3' : null,
        }, svg)
        text({ x: full ? B.x1 - 6 : xB(chars) + 6, y: yB + mid, class: 'value', 'text-anchor': full ? 'end' : 'start' }, svg, full ? 'full text, up to 5,000' : `~${int(chars)}`)
        return { name, ads, note, yA }
      })
      const items = marks.map((m) => ({
        text: `${m.name}: ${int(m.ads)} ads, ${share(m.ads)}% of the total; the search returns the ${m.note}.`,
        tip: `<b>${m.name}</b><span class="big">${int(m.ads)} ads</span><span>${share(m.ads)}% of ${int(J.total)} · ${m.note}</span>`,
        pos: () => svgPos(svg, xA(m.ads), m.yA + bar.dy),
      }))
      const ui = interact(fig, svg, {
        label: 'Job ads per source and how much of each ad description the source returns. Arrow keys: one source at a time.',
        count: () => items.length,
        at: (i) => items[i],
      })
      onPoint(svg, (e) => {
        const y = pointerPos(e, host).y
        const i = y >= A.y && y < A.y + n * row ? Math.floor((y - A.y) / row) : y >= B.y && y < B.y + n * row ? Math.floor((y - B.y) / row) : -1
        if (i >= 0) ui.show(items[i])
        else ui.hide()
      })
    })
  }

  // One square per ad: 8,679 squares, one block per source, the same number of columns in every block,
  // so the blocks' heights compare. Small vermilion squares: the ads whose search returns only a summary;
  // full squares: the full description.
  function jobWaffle(fig) {
    const J = D.job
    const host = fig.querySelector('[data-plot]')
    sized(host, (W) => {
      const cell = W >= 900 ? 6 : W >= 600 ? 5 : 4
      const cols = Math.floor(W / cell)
      const big = cell - 1
      const small = Math.max(2, Math.floor(cell / 2))
      const off = Math.floor((big - small) / 2)
      const box = html('div', { class: 'waffle' }, host)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const groups = J.sources.map(([name, ads, chars, note], i) => {
        const full = chars >= 5000
        const g = html('div', { class: 'wf-group' }, box)
        const label = html('p', { class: 'wf-label' }, g)
        label.innerHTML = `<b>${name}</b> <span class="tab">${int(ads)}</span> ads · ${full ? 'full text' : `a summary of ~${int(chars)} characters`}`
        const rows = Math.ceil(ads / cols)
        const canvas = html('canvas', { class: 'cv' }, g)
        canvas.width = Math.round(cols * cell * dpr)
        canvas.height = Math.round(rows * cell * dpr)
        canvas.style.width = `${cols * cell}px`
        canvas.style.height = `${rows * cell}px`
        const ctx = canvas.getContext('2d')
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.fillStyle = full ? css(fig, '--data-3') : css(fig, '--signal')
        const s = full ? big : small
        const o = full ? 0 : off
        for (let k = 0; k < ads; k++) ctx.fillRect((k % cols) * cell + o, Math.floor(k / cols) * cell + o, s, s)
        return { i, g, canvas, name, ads, note }
      })
      const items = groups.map((g) => ({
        i: g.i,
        text: `${g.name}: ${int(g.ads)} ads, ${share(g.ads)}% of the total; the search returns the ${g.note}.`,
        tip: `<b>${g.name}</b><span class="big">${int(g.ads)} ads</span><span>${share(g.ads)}% of ${int(J.total)} · ${g.note}</span>`,
        pos: () => boxPos(g.canvas, host, 8),
      }))
      const ui = interact(fig, box, {
        label: 'The 8,679 job ads, one square each, in one block per source. Arrow keys: one source at a time.',
        count: () => items.length,
        at: (i) => items[i],
        onShow: (it) => groups.forEach((g) => g.g.classList.toggle('dim', g.i !== it.i)),
        onHide: () => groups.forEach((g) => g.g.classList.remove('dim')),
      })
      groups.forEach((g) => onPoint(g.g, () => ui.show(items[g.i])))
    })
  }

  // ------------------------------------------------------------------ Stockz (AMZN back-test)
  function windowItem(w, i) {
    const end = w.days[w.days.length - 1][0]
    const closer = w.prophet < w.naive ? 'The forecast was closer' : '“Won’t move” was closer'
    return {
      i,
      text: `Window ${i + 1} of 12, ${range(w.days[0][0], end)}: forecast error ${w.prophet}%, “price won’t move” ${w.naive}%. ${closer}.`,
      tip: `<b>${range(w.days[0][0], end)}</b><span class="big">${w.prophet}% <i>vs</i> ${w.naive}%</span><span>mean error of the forecast · of “price won’t move”, over ${w.days.length} trading days</span><span class="verdict${w.prophet < w.naive ? ' yes' : ''}">${closer}</span>`,
    }
  }

  function stockzLine(fig) {
    const Z = D.stockz
    const host = fig.querySelector('[data-plot]')
    sized(host, (W) => {
      const wide = W >= 700
      const H = wide ? 380 : 250
      const errH = wide ? 120 : 92
      const m = { l: 48, r: wide ? 16 : 6, t: 14, b: 26 }
      const total = H + errH + 34
      const svg = el('svg', { viewBox: `0 0 ${W} ${total}`, width: W, height: total, class: 'svg' }, host)
      const t0 = Date.parse(Z.closes[0][0])
      const t1 = Date.parse(Z.closes[Z.closes.length - 1][0])
      const x = (iso) => m.l + ((Date.parse(iso) - t0) / (t1 - t0)) * (W - m.l - m.r)
      const ys = Z.closes.map((c) => c[1]).concat(Z.windows.flatMap((w) => w.days.flatMap((d) => [d[3], d[4]])))
      const lo = Math.floor(Math.min(...ys) / 20) * 20
      const hi = Math.ceil(Math.max(...ys) / 20) * 20
      const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b)
      const grid = el('g', {}, svg)
      for (let v = lo; v <= hi; v += 40) {
        el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: css(fig, '--hair'), 'stroke-width': 1 }, grid)
        text({ x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' }, grid, `$${v}`)
      }
      const ticks = wide
        ? [['2025-12-01', 'Dec 2025'], ['2026-02-01', 'Feb'], ['2026-04-01', 'Apr'], ['2026-06-01', 'Jun'], ['2026-08-01', 'Aug'], ['2026-10-01', 'Oct'], ['2026-12-01', 'Dec 2026', 'end']]
        : [['2026-01-01', 'Jan 2026'], ['2026-04-01', 'Apr'], ['2026-07-01', 'Jul'], ['2026-10-01', 'Oct']]
      for (const [iso, label, anchor = 'middle'] of ticks) text({ x: x(iso), y: H - 6, 'text-anchor': anchor, class: 'tick' }, grid, label)
      const signal = css(fig, '--signal')
      const wins = el('g', {}, svg)
      const groups = Z.windows.map((w) => {
        const gr = el('g', {}, wins)
        const d = w.days
        const band = d.map((r, i) => `${i ? 'L' : 'M'}${x(r[0]).toFixed(1)} ${y(r[4]).toFixed(1)}`).join('') + d.slice().reverse().map((r) => `L${x(r[0]).toFixed(1)} ${y(r[3]).toFixed(1)}`).join('') + 'Z'
        el('path', { d: band, fill: css(fig, '--ink'), opacity: 0.1 }, gr)
        el('line', { x1: x(w.cutoff), x2: x(d[d.length - 1][0]), y1: y(w.last), y2: y(w.last), stroke: css(fig, '--ink-2'), 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, gr)
        el('path', { d: d.map((r, i) => `${i ? 'L' : 'M'}${x(r[0]).toFixed(1)} ${y(r[2]).toFixed(1)}`).join(''), fill: 'none', stroke: signal, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, gr)
        return gr
      })
      el('path', { d: Z.closes.map((c, i) => `${i ? 'L' : 'M'}${x(c[0]).toFixed(1)} ${y(c[1]).toFixed(1)}`).join(''), fill: 'none', stroke: css(fig, '--ink'), 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, svg)
      // direct labels, once
      const w0 = Z.windows[0]
      text({ x: x(w0.days[2][0]), y: y(w0.days[2][4]) - 10, class: 'direct signal' }, svg, 'forecast')
      if (wide) text({ x: x(Z.closes[6][0]), y: y(Z.closes[6][1]) - 14, class: 'direct' }, svg, 'actual close')
      // error per window, below
      const ey0 = H + 30
      const ey = (v) => ey0 + (1 - v / 25) * (errH - 10)
      for (const v of [0, 10, 20]) {
        el('line', { x1: m.l, x2: W - m.r, y1: ey(v), y2: ey(v), stroke: css(fig, '--hair'), 'stroke-width': 1 }, svg)
        text({ x: m.l - 8, y: ey(v) + 4, 'text-anchor': 'end', class: 'tick' }, svg, `${v}%`)
      }
      text({ x: m.l, y: H + 18, class: 'head' }, svg, wide ? 'Error of each window (MAPE): forecast and “price won’t move”' : 'Error of each window (MAPE)')
      Z.windows.forEach((w) => {
        const cx = (x(w.cutoff) + x(w.days[w.days.length - 1][0])) / 2
        el('line', { x1: cx, x2: cx, y1: ey(w.prophet), y2: ey(w.naive), stroke: css(fig, '--ink-3'), 'stroke-width': 1.4 }, svg)
        el('circle', { cx, cy: ey(w.naive), r: wide ? 5 : 4, fill: css(fig, '--plot-bg'), stroke: css(fig, '--ink'), 'stroke-width': 1.8 }, svg)
        el('circle', { cx, cy: ey(w.prophet), r: wide ? 5.5 : 4.5, fill: signal, stroke: css(fig, '--plot-bg'), 'stroke-width': 1.5 }, svg)
      })
      const april = Z.windows[4]
      text({ x: (x(april.cutoff) + x(april.days[april.days.length - 1][0])) / 2 + 10, y: ey(april.prophet) + 4, class: 'direct signal' }, svg, `${april.prophet}%`)
      // interaction: one window at a time
      Z.windows.forEach((w, i) => el('rect', { x: x(w.cutoff), y: m.t, width: x(w.days[w.days.length - 1][0]) - x(w.cutoff), height: total - m.t, fill: 'transparent', 'data-i': i }, svg))
      const items = Z.windows.map((w, i) => ({ ...windowItem(w, i), pos: () => svgPos(svg, (x(w.cutoff) + x(w.days[w.days.length - 1][0])) / 2, y(Math.max(...w.days.map((d) => d[4])))) }))
      const ui = interact(fig, svg, {
        label: 'AMZN closing price and the 30-day forecast from 12 back-test windows. Arrow keys: one window at a time.',
        count: () => items.length,
        at: (i) => items[i],
        onShow: (it) => groups.forEach((g, i) => g.setAttribute('opacity', i === it.i ? 1 : 0.28)),
        onHide: () => groups.forEach((g) => g.setAttribute('opacity', 1)),
      })
      onPoint(svg, (e) => {
        const i = e.target.dataset && e.target.dataset.i
        if (i !== undefined) ui.show(items[+i])
      })
    })
  }

  // Twelve small panels, one per window: a dot per trading day (the close), the forecast line, and a
  // tick from forecast to close for each day: the error, day by day. Each panel has its own price scale.
  function stockzPanels(fig) {
    const Z = D.stockz
    const host = fig.querySelector('[data-plot]')
    sized(host, () => {
      const grid = html('div', { class: 'panels' }, host)
      const signal = css(fig, '--signal')
      const cells = Z.windows.map((w, i) => {
        const cell = html('div', { class: 'panel' }, grid)
        const head = html('p', { class: 'panel-h' }, cell)
        const first = w.days[0][0]
        const win = w.prophet < w.naive
        head.innerHTML = `<span class="when">${day(first, i === 0 || first.slice(5, 7) === '01' ? { day: 'numeric', month: 'short', year: 'numeric' } : undefined)}</span><span class="errs"><span class="f${win ? ' low' : ''}">${w.prophet}%</span> <span class="n${win ? '' : ' low'}">${w.naive}%</span></span>`
        return cell
      })
      const PW = Math.floor(cells[0].getBoundingClientRect().width)
      const PH = Math.round(Math.min(150, Math.max(92, PW * 0.58)))
      const svgs = Z.windows.map((w, i) => {
        const m = { l: 3, r: 3, t: 6, b: 6 }
        const svg = el('svg', { viewBox: `0 0 ${PW} ${PH}`, width: PW, height: PH, class: 'svg' }, cells[i])
        const d = w.days
        const vals = d.flatMap((r) => [r[1], r[2], w.last])
        const lo = Math.min(...vals)
        const hi = Math.max(...vals)
        const pad = (hi - lo) * 0.06
        const x = (k) => m.l + (k / (d.length - 1)) * (PW - m.l - m.r)
        const y = (v) => m.t + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (PH - m.t - m.b)
        el('rect', { x: 0, y: 0, width: PW, height: PH, fill: 'none', stroke: css(fig, '--line'), 'stroke-width': 1 }, svg)
        el('line', { x1: m.l, x2: PW - m.r, y1: y(w.last), y2: y(w.last), stroke: css(fig, '--ink-3'), 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg)
        d.forEach((r, k) => el('line', { x1: x(k), x2: x(k), y1: y(r[2]), y2: y(r[1]), stroke: signal, 'stroke-width': 1.4, opacity: 0.6 }, svg))
        el('path', { d: d.map((r, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(r[2]).toFixed(1)}`).join(''), fill: 'none', stroke: signal, 'stroke-width': 2 }, svg)
        d.forEach((r, k) => el('circle', { cx: x(k), cy: y(r[1]), r: PW >= 200 ? 2.6 : 2.1, fill: css(fig, '--ink') }, svg))
        return svg
      })
      const items = Z.windows.map((w, i) => ({ ...windowItem(w, i), pos: () => boxPos(svgs[i], host, 10) }))
      const ui = interact(fig, grid, {
        label: 'Twelve 30-day back-test windows on AMZN, one panel each. Arrow keys: one window at a time.',
        count: () => items.length,
        at: (i) => items[i],
        onShow: (it) => cells.forEach((c, i) => c.classList.toggle('dim', i !== it.i)),
        onHide: () => cells.forEach((c) => c.classList.remove('dim')),
      })
      cells.forEach((c, i) => onPoint(c, () => ui.show(items[i])))
    })
  }

  // ------------------------------------------------------------------ ShopWise ("souris")
  // swarm: dots pushed apart vertically so that none overlaps (one dot per result, all visible)
  function shopPlot(fig, { swarm = false } = {}) {
    const S = D.shop.souris
    const host = fig.querySelector('[data-plot]')
    const order = ['Amazon', 'Auchan', 'Leclerc', 'Materiel.net', 'Glotelho']
    sized(host, (W) => {
      const wide = W >= 600
      const strip = swarm ? (wide ? 74 : 66) : wide ? 52 : 38
      const lab = wide ? 0 : 22 // narrow: the retailer's name sits above its row
      const row = strip + lab
      const m = { l: wide ? 112 : 2, r: 14, t: 8, b: 30 }
      const H = m.t + row * order.length + m.b
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'svg' }, host)
      const lmax = Math.log10(2000)
      const x = (p) => m.l + (Math.log10(p) / lmax) * (W - m.l - m.r)
      const labelled = wide ? [2, 5, 10, 20, 50, 100, 200, 500, 1000] : [10, 100, 1000]
      for (const v of [2, 5, 10, 20, 50, 100, 200, 500, 1000]) {
        order.forEach((_, r) => {
          const top = m.t + row * r + lab
          el('line', { x1: x(v), x2: x(v), y1: top + 2, y2: top + strip - 2, stroke: css(fig, '--hair'), 'stroke-width': 1 }, svg)
        })
        if (labelled.includes(v)) text({ x: x(v), y: H - 10, 'text-anchor': 'middle', class: 'tick' }, svg, `€${v.toLocaleString('en-GB')}`)
      }
      const hits = []
      const rest = []
      const rad = swarm ? (wide ? 3.3 : 2.8) : 3
      order.forEach((name, r) => {
        const top = m.t + row * r
        const cy = top + lab + strip / 2
        const rows = S.rows.filter((d) => d.s === name)
        const priced = rows.filter((d) => d.p !== null)
        const n = S.per_source[name] ? S.per_source[name].n : 0
        const note = n === 0 ? 'no results' : `${n} results${priced.length < n ? `, ${n - priced.length} unpriced` : ''}`
        if (wide) {
          text({ x: 0, y: cy + 1, class: 'row-label' }, svg, name)
          text({ x: 0, y: cy + 18, class: 'row-note' }, svg, note)
        } else {
          const t = el('text', { x: 0, y: top + 16 }, svg)
          el('tspan', { class: 'row-label' }, t).textContent = name
          el('tspan', { class: 'row-note', dx: 8 }, t).textContent = note
        }
        const placed = []
        priced.sort((a, b) => a.p - b.p).forEach((d, k) => {
          const px = x(d.p)
          let py = cy
          if (swarm) {
            for (let off = 0; off < strip / 2; off += 1.2) {
              const free = (off === 0 ? [cy] : [cy - off, cy + off]).find((c) => placed.every((q) => (q.x - px) ** 2 + (q.y - c) ** 2 >= (2 * rad + 0.6) ** 2))
              if (free !== undefined) {
                py = free
                break
              }
            }
          } else {
            py = cy + (((k * 7919) % 17) / 16 - 0.5) * (strip - 22)
          }
          placed.push({ x: px, y: py })
          const pt = { ...d, x: px, y: py }
          if (d.hit) hits.push(pt)
          else {
            rest.push(pt)
            el('circle', { cx: px, cy: py, r: rad, fill: css(fig, '--data-2'), opacity: swarm ? 0.95 : 0.7 }, svg)
          }
        })
      })
      for (const d of hits) el('circle', { cx: d.x, cy: d.y, r: wide ? 6 : 5, fill: css(fig, '--signal'), stroke: css(fig, '--plot-bg'), 'stroke-width': 1.6 }, svg)
      // direct labels: the range of the one product
      const lo = hits.reduce((a, b) => (a.p < b.p ? a : b))
      const hi = hits.reduce((a, b) => (a.p > b.p ? a : b))
      text({ x: x(hi.p) + 12, y: hi.y + 4, class: 'direct signal' }, svg, `M171 ${eur2(hi.p)}`)
      // wide: above and to the left of the cheapest offer; narrow: level with it, clear of the retailer's name
      text({ x: x(lo.p) - (wide ? 10 : 9), y: wide ? lo.y - 10 : lo.y + 5, class: 'direct signal', 'text-anchor': 'end' }, svg, eur2(lo.p))
      const tipOf = (d) => `<b>${d.s}</b><span class="big">${eur2(d.p)}</span><span>${d.t}</span>${d.hit ? '<span class="verdict yes">One of the eight M171 offers</span>' : ''}`
      const items = hits
        .slice()
        .sort((a, b) => a.p - b.p)
        .map((d) => ({ d, text: `${d.s}: ${d.t}, ${eur2(d.p)}.`, tip: tipOf(d), pos: () => svgPos(svg, d.x, d.y) }))
      const ring = el('circle', { r: 0, fill: 'none', stroke: css(fig, '--ink'), 'stroke-width': 2, 'pointer-events': 'none' }, svg)
      const ui = interact(fig, svg, {
        label: 'Every result of one ShopWise search for “souris”, by retailer and price. Arrow keys: the eight offers for the Logitech M171, cheapest first.',
        count: () => items.length,
        at: (i) => items[i],
        onShow: ({ d }) => {
          ring.setAttribute('cx', d.x)
          ring.setAttribute('cy', d.y)
          ring.setAttribute('r', d.hit ? 9.5 : rad + 3.5)
        },
        onHide: () => ring.setAttribute('r', 0),
      })
      onPoint(svg, (e) => {
        const p = pointerPos(e, host)
        let best = null
        let bd = 12 ** 2
        for (const d of hits.concat(rest)) {
          const dd = (d.x - p.x) ** 2 + (d.y - p.y) ** 2
          if (dd < bd) {
            bd = dd
            best = d
          }
        }
        if (best) ui.show({ d: best, tip: tipOf(best), pos: () => svgPos(svg, best.x, best.y) })
        else ui.hide()
      })
    })
  }

  window.Viz = { milanDays, toitMap, toitLegend, jobBars, jobWaffle, stockzLine, stockzPanels, shopPlot, fmt: { eur, eur2, int, day } }
})()
