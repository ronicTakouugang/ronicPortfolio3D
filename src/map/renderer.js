// Fig. 1 map: loads the data, picks WebGL2 or the 2D fallback, and redraws only when the day or the
// size changes, at most once per frame. The device pixel ratio is capped at 1.5.
import { NN, columns } from './layout.js'
import { loadMapData } from './data.js'
import { createWebGL } from './webgl.js'
import { createCanvas2D } from './canvas2d.js'

export const MAX_DPR = 1.5

export async function createMap(canvas, { url, counts, renderer = 'auto', dpr, preserveDrawingBuffer, onLost }) {
  const data = await loadMapData(url, counts)
  const cols = columns(data.traffic)
  const impl =
    (renderer !== '2d' && createWebGL(canvas, cols, { preserveDrawingBuffer, onLost })) || createCanvas2D(canvas, cols)
  if (!impl) throw new Error('No canvas renderer available')

  const flagged = new Uint8Array(NN)
  let day = -1
  let frame = 0
  let sized = false

  const size = () => {
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return false
    impl.resize(box.width, box.height, dpr ?? Math.min(window.devicePixelRatio || 1, MAX_DPR))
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
    if (!frame) frame = requestAnimationFrame(render)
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
    // Draw now, without waiting for the next frame (poster export).
    flush() {
      if (frame) cancelAnimationFrame(frame)
      render()
    },
    destroy() {
      if (frame) cancelAnimationFrame(frame)
      impl.destroy()
    },
  }
}
