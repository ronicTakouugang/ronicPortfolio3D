// Fig. 1 renderer, off the main thread. The page hands over its canvas (transferControlToOffscreen)
// and only posts the day to show and the canvas size. Creating the WebGL context can take a few
// hundred milliseconds the first time a browser does it; here that time never blocks the page.
import { createMap } from './renderer.js'

let map = null
let day = 0
let box = { width: 0, height: 0, dpr: 1 }

async function init(m) {
  day = m.day
  box = m.box
  try {
    map = await createMap(m.canvas, {
      url: m.url,
      counts: m.counts,
      measure: () => box,
      onLost: () => self.postMessage({ type: 'lost' }),
    })
    map.show(day)
    map.flush()
    self.postMessage({ type: 'ready', kind: map.kind })
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err?.message ?? err) })
  }
}

self.onmessage = ({ data: m }) => {
  if (m.type === 'init') init(m)
  else if (m.type === 'show') {
    day = m.day
    map?.show(day)
  } else if (m.type === 'resize') {
    box = m.box
    map?.resize()
  }
}
