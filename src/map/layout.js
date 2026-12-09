// Geometry shared by the two map renderers. Milan is a 100 × 100 grid drawn in isometric view: each
// zone is a column whose height and grey level come from its mean internet traffic (one byte).

export const N = 100
export const NN = N * N
export const LEVELS = 12

// Column ramp, from a pale tint of the petrol data ramp (#DCE8EE) to between its steps 3 and 4
// (#186B91), and the three faces of a flagged column: the signal (#E64A1B) on top, darker on the sides.
export const GREY_LO = [220, 232, 238]
export const GREY_HI = [24, 107, 145]
export const FACE_SHADE = { left: 0.8, right: 0.9, top: 1 }
export const FLAG = { left: [166, 52, 18], right: [204, 63, 23], top: [230, 74, 27] }
// Column width and depth as a share of the grid step: the gaps keep the columns readable.
export const WIDTH = 0.86
// Highest device pixel ratio the canvas is drawn at: sharper costs fill rate for little gain.
export const MAX_DPR = 1.5

export function columns(traffic) {
  const level = new Uint8Array(NN)
  const height = new Float32Array(NN)
  let minY = Infinity
  let maxY = -Infinity
  for (let k = 0; k < NN; k++) {
    const v = traffic[k] / 255
    level[k] = Math.min(LEVELS - 1, Math.floor(Math.pow(v, 1.6) * LEVELS))
    height[k] = 34 * Math.pow(v, 3.2) + 0.3
    const y = (((k / N) | 0) + (k % N)) * 0.5
    minY = Math.min(minY, y - 0.5 - height[k])
    maxY = Math.max(maxY, y + 0.5)
  }
  return { level, height, minY, maxY }
}

// Scale (one grid step, in pixels) and origin that fit the grid into a W × H canvas. The padding is a
// share of the width, so a render at any size is the same picture scaled: the poster image and the
// live canvas line up exactly.
export function fit(cols, W, H) {
  const pad = W * 0.007
  const span = cols.maxY - cols.minY
  const s = Math.min((W - 2 * pad) / (2 * N), (H - 2 * pad) / span)
  return { s, ox: W / 2, oy: (H - span * s) / 2 - cols.minY * s }
}

// Back-to-front order: columns on the same diagonal never overlap, so drawing diagonal after diagonal
// is a correct painter's order.
export function paintOrder() {
  const order = new Uint16Array(NN)
  let i = 0
  for (let d = 0; d <= 2 * (N - 1); d++) {
    for (let r = Math.max(0, d - (N - 1)); r <= Math.min(N - 1, d); r++) order[i++] = r * N + (d - r)
  }
  return order
}

export function greyOf(level) {
  const t = (level + 0.5) / LEVELS
  return GREY_LO.map((lo, i) => lo + (GREY_HI[i] - lo) * t)
}
