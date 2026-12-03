// Fig. 1 map: loads the data, picks WebGL2 or the 2D fallback, and redraws only when the day or the
// size changes, at most once per frame. The device pixel ratio is capped at 1.5. Nothing here needs
// the DOM, so the same code runs in the page or in a worker (see client.js and worker.js).
import { MAX_DPR, NN, columns } from './layout.js'
import { loadMapData } from './data.js'
import { createWebGL } from './webgl.js'
import { createCanvas2D } from './canvas2d.js'

export { MAX_DPR }

// Workers may lack requestAnimationFrame: fall back to a 16 ms timer.
const nextFrame = (cb) => (globalThis.requestAnimationFrame ? requestAnimationFrame(cb) : setTimeout(cb, 16))
const cancelFrame = (id) => (globalThis.cancelAnimationFrame ? cancelAnimationFrame(id) : clearTimeout(id))

// measure() gives the canvas's CSS size and pixel ratio. By default it reads them from the page;
// in a worker the caller supplies them.
export async function createMap(canvas, { url, counts, renderer = 'auto', dpr, measure, preserveDrawingBuffer, onLost }) {
  const data = await loadMapData(url, counts)
  const cols = columns(data.traffic)
  const impl =
    (renderer !== '2d' && createWebGL(canvas, cols, { preserveDrawingBuffer, onLost })) || createCanvas2D(canvas, cols)
  if (!impl) throw new Error('No canvas renderer available')

  const flagged = new Uint8Array(NN)
  let day = -1
  let frame = 0
  let sized = false

  const metrics =
    measure ??
    (() => {
      const box = canvas.getBoundingClientRect()
      return { width: box.width, height: box.height, dpr: dpr ?? Math.min(globalThis.devicePixelRatio || 1, MAX_DPR) }
    })
  const size = () => {
    const m = metrics()
    if (!m.width || !m.height) return false
    impl.resize(m.width, m.height, m.dpr)
    return true
  }
  const render = () => {
    frame = 0
    if (day < 0) return
    if (!sized) sized = size()
    if (!sized) return
    flagged.fill(0)
    const start = data.starts[day]
    for (let i = start; i < start + data.counts[day]; i++) flagged[data.cells[i]] = 1
    impl.draw(flagged)
  }
  const schedule = () => {
    if (!frame) frame = nextFrame(render)
  }

  return {
    kind: impl.kind,
    show(d) {
      if (d === day) return
      day = d
      schedule()
    },
    resize() {
      sized = size()
      schedule()
    },
    // Draw now, without waiting for the next frame (first frame, poster export).
    flush() {
      if (frame) cancelFrame(frame)
      render()
    },
    destroy() {
      if (frame) cancelFrame(frame)
      impl.destroy()
    },
  }
}
