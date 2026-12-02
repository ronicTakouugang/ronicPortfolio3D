// Fig. 1: Milan as 10,000 columns (height = mean internet traffic), flagged zones in orange.
// Shows 1 January 2014 by default. The timeline is a slider (pointer and keyboard); "Replay"
// steps through the 52 days of data and is hidden when the reader prefers reduced motion.
(function () {
  'use strict'
  var data = window.MILAN_HERO
  var canvas = document.getElementById('fig1-map')
  var strip = document.getElementById('fig1-timeline')
  if (!data || !canvas || !strip || !canvas.getContext) return

  var i18n = JSON.parse(document.getElementById('i18n').textContent)
  var t = i18n.figure
  var readout = document.getElementById('fig1-readout')
  var live = document.getElementById('fig1-live')
  var button = document.getElementById('fig1-replay')
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

  var N = 100
  var NN = N * N
  var nDays = data.dates.length
  var LAST = nDays - 1

  function bytes(b64) {
    var s = atob(b64)
    var out = new Uint8Array(s.length)
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
    return out
  }
  var traffic = bytes(data.traffic)
  var raw = bytes(data.cells)
  var cells = new Uint16Array(raw.length / 2)
  for (var c = 0; c < cells.length; c++) cells[c] = raw[2 * c] | (raw[2 * c + 1] << 8)
  var starts = []
  var acc = 0
  data.counts.forEach(function (n) { starts.push(acc); acc += n })

  // Columns: height from traffic, grey level in 12 steps (light to mid grey), flagged in orange.
  var LEVELS = 12
  var level = new Uint8Array(NN)
  var unitH = new Float32Array(NN)
  for (var k = 0; k < NN; k++) {
    var v = traffic[k] / 255
    level[k] = Math.min(LEVELS - 1, Math.floor(Math.pow(v, 1.6) * LEVELS))
    unitH[k] = 34 * Math.pow(v, 3.2) + 0.3
  }
  function shade(rgb, f) {
    return 'rgb(' + Math.round(rgb[0] * f) + ',' + Math.round(rgb[1] * f) + ',' + Math.round(rgb[2] * f) + ')'
  }
  var fills = []
  for (var l = 0; l < LEVELS; l++) {
    var tt = (l + 0.5) / LEVELS
    var lo = [229, 229, 223]
    var hi = [146, 148, 154]
    var rgb = [0, 1, 2].map(function (i) { return lo[i] + (hi[i] - lo[i]) * tt })
    fills.push({ top: shade(rgb, 1), left: shade(rgb, 0.8), right: shade(rgb, 0.9) })
  }
  fills.push({ top: '#FF5B1F', left: '#B9400F', right: '#E2501A' }) // flagged
  var FLAG = LEVELS

  var flagged = new Uint8Array(NN)
  function setDay(d) {
    flagged.fill(0)
    for (var i = starts[d]; i < starts[d] + data.counts[d]; i++) flagged[cells[i]] = 1
  }

  var ctx = canvas.getContext('2d')
  var geo = null
  var px = new Float32Array(NN)
  var py = new Float32Array(NN)
  var ph = new Float32Array(NN)
  function layout() {
    var W = canvas.clientWidth
    var H = canvas.clientHeight
    if (!W || !H) return false
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    var minY = Infinity
    var maxY = -Infinity
    for (var k = 0; k < NN; k++) {
      var r = (k / N) | 0
      var c = k % N
      var Y = (c + r) * 0.5
      if (Y - 0.5 - unitH[k] < minY) minY = Y - 0.5 - unitH[k]
      if (Y + 0.5 > maxY) maxY = Y + 0.5
    }
    var pad = 6
    var s = Math.min((W - 2 * pad) / (2 * N), (H - 2 * pad) / (maxY - minY))
    geo = { W: W, H: H, dpr: dpr, s: s, ox: W / 2, oy: (H - (maxY - minY) * s) / 2 - minY * s }
    // Screen position and height of every column, computed once per size.
    for (k = 0; k < NN; k++) {
      var rr = (k / N) | 0
      var cc = k % N
      px[k] = geo.ox + (cc - rr) * s
      py[k] = geo.oy + (cc + rr) * s * 0.5
      ph[k] = unitH[k] * s
    }
    return true
  }

  // Painter's order by diagonals. Columns on one diagonal never overlap, so each diagonal is
  // drawn with one path per colour and face: about 30 fills per diagonal instead of 3 per column.
  var buckets = []
  for (var b = 0; b <= LEVELS; b++) buckets.push([])
  function draw() {
    if (!geo && !layout()) return
    var g = geo
    var ax = g.s * 0.86
    var by = g.s * 0.5 * 0.86
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0)
    ctx.clearRect(0, 0, g.W, g.H)
    for (var s = 0; s <= 2 * (N - 1); s++) {
      for (var b = 0; b <= LEVELS; b++) buckets[b].length = 0
      var r0 = Math.max(0, s - (N - 1))
      var r1 = Math.min(N - 1, s)
      for (var r = r0; r <= r1; r++) {
        var k = r * N + (s - r)
        buckets[flagged[k] ? FLAG : level[k]].push(k)
      }
      for (b = 0; b <= LEVELS; b++) {
        var list = buckets[b]
        if (!list.length) continue
        var f = fills[b]
        for (var face = 0; face < 3; face++) {
          ctx.beginPath()
          for (var i = 0; i < list.length; i++) {
            var kk = list[i]
            var X = px[kk]
            var Y = py[kk]
            var h = ph[kk]
            if (face === 0) {
              ctx.moveTo(X - ax, Y - h); ctx.lineTo(X, Y + by - h); ctx.lineTo(X, Y + by); ctx.lineTo(X - ax, Y)
            } else if (face === 1) {
              ctx.moveTo(X, Y + by - h); ctx.lineTo(X + ax, Y - h); ctx.lineTo(X + ax, Y); ctx.lineTo(X, Y + by)
            } else {
              ctx.moveTo(X, Y - by - h); ctx.lineTo(X + ax, Y - h); ctx.lineTo(X, Y + by - h); ctx.lineTo(X - ax, Y - h)
            }
            ctx.closePath()
          }
          ctx.fillStyle = face === 0 ? f.left : face === 1 ? f.right : f.top
          ctx.fill()
        }
      }
    }
  }

  // Readout, bars and slider state.
  var dateFmt = new Intl.DateTimeFormat(i18n.locale, Object.assign({ timeZone: 'UTC' }, t.dateFormat))
  var numFmt = new Intl.NumberFormat(i18n.locale)
  function dateText(d) {
    var s = dateFmt.format(new Date(data.dates[d] + 'T00:00:00Z'))
    return i18n.lang === 'fr' ? s.replace(/^1 /, '1er ') : s
  }
  function labelText(d) {
    return t.dayLabel.replace('{date}', dateText(d)).replace('{count}', numFmt.format(data.counts[d]))
  }
  function renderReadout(d) {
    var parts = t.dayLabel.split(/(\{date\}|\{count\})/)
    readout.textContent = ''
    parts.forEach(function (p) {
      if (p === '{date}') {
        var span = document.createElement('span')
        span.textContent = dateText(d)
        readout.appendChild(span)
      } else if (p === '{count}') {
        var bEl = document.createElement('b')
        bEl.textContent = numFmt.format(data.counts[d])
        readout.appendChild(bEl)
      } else if (p) readout.appendChild(document.createTextNode(p))
    })
  }
  var dayEls = Array.prototype.slice.call(strip.querySelectorAll('.tl-day'))
  var shown = LAST
  var committed = LAST
  var hovered = -1
  var frame = 0
  function show(d) {
    shown = d
    renderReadout(d)
    dayEls.forEach(function (el, i) { el.classList.toggle('is-on', i === d) })
    if (frame) return
    frame = requestAnimationFrame(function () {
      frame = 0
      setDay(shown)
      draw()
    })
  }
  function commit(d) {
    committed = Math.max(0, Math.min(LAST, d))
    strip.setAttribute('aria-valuenow', String(committed + 1))
    strip.setAttribute('aria-valuetext', labelText(committed))
    show(committed)
  }

  function dayAt(e) {
    var el = e.target.closest && e.target.closest('.tl-day')
    if (el) return +el.getAttribute('data-i')
    var best = -1
    var bd = Infinity
    dayEls.forEach(function (node, i) {
      var r = node.getBoundingClientRect()
      var dd = Math.abs((r.left + r.right) / 2 - e.clientX)
      if (dd < bd) { bd = dd; best = i }
    })
    return best
  }
  function setHover(d) {
    if (hovered === d) return
    if (hovered >= 0) dayEls[hovered].classList.remove('is-hover')
    hovered = d
    if (d >= 0) dayEls[d].classList.add('is-hover')
  }
  strip.addEventListener('pointermove', function (e) {
    if (playing) return
    var d = dayAt(e)
    setHover(d)
    if (d >= 0 && d !== shown) show(d)
  })
  strip.addEventListener('pointerleave', function () {
    setHover(-1)
    if (!playing && shown !== committed) show(committed)
  })
  strip.addEventListener('click', function (e) {
    stop()
    var d = dayAt(e)
    if (d >= 0) commit(d)
  })
  strip.addEventListener('keydown', function (e) {
    var step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]
    if (step === undefined && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    stop()
    commit(e.key === 'Home' ? 0 : e.key === 'End' ? LAST : committed + step)
  })

  // Replay: 52 days in about six seconds, ends on 1 January. The day follows the clock, so a slow
  // device skips days instead of stretching the replay or queueing redraws.
  var STEP = 110
  var playing = false
  var loop = 0
  var t0 = 0
  function setButton(isPlaying) {
    button.querySelector('span').textContent = isPlaying ? t.stop : t.replay
    button.querySelector('svg').innerHTML = isPlaying
      ? '<rect x="2.5" y="2.5" width="9" height="9" fill="currentColor"/>'
      : '<path d="M3 1.5v11l9-5.5z" fill="currentColor"/>'
  }
  function tick(now) {
    if (!playing) return
    if (!t0) t0 = now
    var d = Math.min(LAST, Math.floor((now - t0) / STEP))
    if (d !== shown) show(d)
    if (d < LAST) {
      loop = requestAnimationFrame(tick)
      return
    }
    stop()
    live.textContent = t.replayDone + ' ' + labelText(LAST)
  }
  function stop() {
    if (!playing) return
    cancelAnimationFrame(loop)
    playing = false
    setButton(false)
    commit(shown)
  }
  function start() {
    if (reduce.matches) return
    playing = true
    setButton(true)
    live.textContent = ''
    t0 = 0
    show(0)
    loop = requestAnimationFrame(tick)
  }
  if (button) {
    button.addEventListener('click', function () { if (playing) stop(); else start() })
  }
  reduce.addEventListener && reduce.addEventListener('change', function () { if (reduce.matches) stop() })
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop() })

  var resizeTimer = 0
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(function () { if (layout()) { setDay(shown); draw() } }, 120)
  })

  layout()
  setDay(LAST)
  draw()
})()
