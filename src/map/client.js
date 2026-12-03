// Fig. 1 map, seen from the page. Where the browser can hand a canvas to a worker, the renderer runs
// in worker.js and the page only posts the day to show and the canvas size; elsewhere it runs here,
// on the main thread. Either way the promise resolves once the first frame is drawn.
import { MAX_DPR } from './layout.js'

const metrics = (canvas) => {
  const r = canvas.getBoundingClientRect()
  return { width: r.width, height: r.height, dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR) }
}

const offscreen = () =>
  typeof Worker !== 'undefined' &&
  typeof OffscreenCanvas !== 'undefined' &&
  'transferControlToOffscreen' in HTMLCanvasElement.prototype

export async function openMap(canvas, { url, counts, day, onLost }) {
  if (offscreen()) return inWorker(canvas, { url, counts, day, onLost })
  const { createMap } = await import('./renderer.js')
  const map = await createMap(canvas, { url, counts, onLost })
  map.show(day)
  map.flush()
  return map
}

// A canvas can be transferred only once: if the worker fails, the poster stays in place.
function inWorker(canvas, { url, counts, day, onLost }) {
  const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
  const surface = canvas.transferControlToOffscreen()
  return new Promise((resolve, reject) => {
    const fail = (message) => {
      worker.terminate()
      reject(new Error(message))
    }
    const api = {
      kind: 'worker',
      show: (d) => worker.postMessage({ type: 'show', day: d }),
      resize: () => worker.postMessage({ type: 'resize', box: metrics(canvas) }),
      flush() {},
      destroy: () => worker.terminate(),
    }
    worker.onerror = (e) => fail(e.message || 'map worker failed to start')
    worker.onmessage = ({ data: m }) => {
      if (m.type === 'ready') resolve({ ...api, kind: `worker/${m.kind}` })
      else if (m.type === 'error') fail(m.message)
      else if (m.type === 'lost') onLost?.()
    }
    worker.postMessage(
      { type: 'init', canvas: surface, url: new URL(url, location.href).href, counts, day, box: metrics(canvas) },
      [surface],
    )
  })
}
