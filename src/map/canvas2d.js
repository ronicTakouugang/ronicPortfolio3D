// Canvas 2D renderer, for browsers without WebGL2. Same picture, drawn diagonal by diagonal with one
// path per colour and face: about 30 fills per diagonal instead of 3 per column.
import { N, NN, LEVELS, FACE_SHADE, FLAG, WIDTH, fit, greyOf } from './layout.js'

const rgb = (c, f = 1) => `rgb(${c.map((v) => Math.round(v * f)).join(',')})`

export function createCanvas2D(canvas, cols) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const fills = []
  for (let l = 0; l < LEVELS; l++) {
    const g = greyOf(l)
    fills.push({ left: rgb(g, FACE_SHADE.left), right: rgb(g, FACE_SHADE.right), top: rgb(g) })
  }
  fills.push({ left: rgb(FLAG.left), right: rgb(FLAG.right), top: rgb(FLAG.top) })
  const FLAGGED = LEVELS
  const buckets = fills.map(() => [])
  const px = new Float32Array(NN)
  const py = new Float32Array(NN)
  const ph = new Float32Array(NN)
  let laidOut = ''

  // Screen position and height of every column, computed once per canvas size.
  function layout(W, H) {
    const key = `${W}x${H}`
    if (key === laidOut) return
    laidOut = key
    const f = fit(cols, W, H)
    for (let k = 0; k < NN; k++) {
      const r = (k / N) | 0
      const c = k % N
      px[k] = f.ox + (c - r) * f.s
      py[k] = f.oy + (c + r) * f.s * 0.5
      ph[k] = cols.height[k] * f.s
    }
  }

  return {
    kind: '2d',
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
    },
    draw(flagged) {
      const W = canvas.width
      const H = canvas.height
      layout(W, H)
      const s = fit(cols, W, H).s
      const ax = s * WIDTH
      const by = s * WIDTH * 0.5
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, W, H)
      for (let d = 0; d <= 2 * (N - 1); d++) {
        for (const b of buckets) b.length = 0
        for (let r = Math.max(0, d - (N - 1)); r <= Math.min(N - 1, d); r++) {
          const k = r * N + (d - r)
          buckets[flagged[k] ? FLAGGED : cols.level[k]].push(k)
        }
        buckets.forEach((list, b) => {
          if (!list.length) return
          for (const face of ['left', 'right', 'top']) {
            ctx.beginPath()
            for (const k of list) {
              const X = px[k]
              const Y = py[k]
              const h = ph[k]
              if (face === 'left') {
                ctx.moveTo(X - ax, Y - h)
                ctx.lineTo(X, Y + by - h)
                ctx.lineTo(X, Y + by)
                ctx.lineTo(X - ax, Y)
              } else if (face === 'right') {
                ctx.moveTo(X, Y + by - h)
                ctx.lineTo(X + ax, Y - h)
                ctx.lineTo(X + ax, Y)
                ctx.lineTo(X, Y + by)
              } else {
                ctx.moveTo(X, Y - by - h)
                ctx.lineTo(X + ax, Y - h)
                ctx.lineTo(X, Y + by - h)
                ctx.lineTo(X - ax, Y - h)
              }
              ctx.closePath()
            }
            ctx.fillStyle = fills[b][face]
            ctx.fill()
          }
        })
      }
    },
    destroy() {},
  }
}
