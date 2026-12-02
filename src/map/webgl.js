// WebGL2 renderer: the 10,000 columns in one instanced draw call (18 vertices per column: left,
// right and top faces). Instances are stored in painter's order, and GL rasterises primitives in
// order, so no depth buffer is needed. Changing the day only re-uploads 10,000 flag bytes.
import { NN, FACE_SHADE, FLAG, GREY_HI, GREY_LO, WIDTH, fit, paintOrder } from './layout.js'

const vec3 = (rgb) => `vec3(${rgb.map((v) => (v / 255).toFixed(4)).join(', ')})`

const VERTEX = `#version 300 es
layout(location = 0) in vec4 a_corner; // dx, dy, raised (1 = top of the column), face (0 left, 1 right, 2 top)
layout(location = 1) in vec2 a_cell;   // column, row
layout(location = 2) in float a_height; // grid steps
layout(location = 3) in float a_level;  // grey level, 0 to 11
layout(location = 4) in float a_flag;   // 1 when the zone is flagged on the day shown
uniform vec2 u_size; // canvas size, device pixels
uniform vec3 u_fit;  // grid step, origin x, origin y (device pixels)
out vec3 v_color;
void main() {
  float s = u_fit.x;
  float x = u_fit.y + (a_cell.x - a_cell.y) * s + a_corner.x * s * ${WIDTH.toFixed(2)};
  float y = u_fit.z + (a_cell.x + a_cell.y) * s * 0.5 + a_corner.y * s * ${(WIDTH / 2).toFixed(2)} - a_corner.z * a_height * s;
  gl_Position = vec4(x / u_size.x * 2.0 - 1.0, 1.0 - y / u_size.y * 2.0, 0.0, 1.0);
  float face = a_corner.w;
  float shade = face < 0.5 ? ${FACE_SHADE.left.toFixed(2)} : face < 1.5 ? ${FACE_SHADE.right.toFixed(2)} : 1.0;
  vec3 grey = mix(${vec3(GREY_LO)}, ${vec3(GREY_HI)}, (a_level + 0.5) / 12.0) * shade;
  vec3 flag = face < 0.5 ? ${vec3(FLAG.left)} : face < 1.5 ? ${vec3(FLAG.right)} : ${vec3(FLAG.top)};
  v_color = mix(grey, flag, a_flag);
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 v_color;
out vec4 color;
void main() { color = vec4(v_color, 1.0); }`

// Two triangles per face: corners A B C and A C D.
const FACES = [
  [[-1, 0, 1], [0, 1, 1], [0, 1, 0], [-1, 0, 0]], // left
  [[0, 1, 1], [1, 0, 1], [1, 0, 0], [0, 1, 0]], // right
  [[0, -1, 1], [1, 0, 1], [0, 1, 1], [-1, 0, 1]], // top
]
const CORNERS = new Float32Array(
  FACES.flatMap((q, face) => [q[0], q[1], q[2], q[0], q[2], q[3]].flatMap(([dx, dy, up]) => [dx, dy, up, face])),
)

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'shader')
  return shader
}

export function createWebGL(canvas, cols, { preserveDrawingBuffer = false, onLost } = {}) {
  let gl = null
  try {
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: false, stencil: false, preserveDrawingBuffer })
  } catch {
    return null
  }
  if (!gl) return null

  let program
  try {
    program = gl.createProgram()
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link')
  } catch {
    return null
  }

  const order = paintOrder()
  const cell = new Uint8Array(NN * 2)
  const height = new Float32Array(NN)
  const level = new Uint8Array(NN)
  for (let i = 0; i < NN; i++) {
    const k = order[i]
    cell[2 * i] = k % 100
    cell[2 * i + 1] = (k / 100) | 0
    height[i] = cols.height[k]
    level[i] = cols.level[k]
  }
  const flags = new Uint8Array(NN)

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const attribute = (loc, data, size, type, divisor, usage = gl.STATIC_DRAW) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, usage)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, type, false, 0, 0)
    gl.vertexAttribDivisor(loc, divisor)
    return buffer
  }
  attribute(0, CORNERS, 4, gl.FLOAT, 0)
  attribute(1, cell, 2, gl.UNSIGNED_BYTE, 1)
  attribute(2, height, 1, gl.FLOAT, 1)
  attribute(3, level, 1, gl.UNSIGNED_BYTE, 1)
  const flagBuffer = attribute(4, flags, 1, gl.UNSIGNED_BYTE, 1, gl.DYNAMIC_DRAW)

  const uSize = gl.getUniformLocation(program, 'u_size')
  const uFit = gl.getUniformLocation(program, 'u_fit')

  const lost = (e) => {
    e.preventDefault()
    onLost?.()
  }
  canvas.addEventListener('webglcontextlost', lost)

  return {
    kind: 'webgl2',
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
    },
    draw(flagged) {
      if (gl.isContextLost()) return
      for (let i = 0; i < NN; i++) flags[i] = flagged[order[i]]
      const W = canvas.width
      const H = canvas.height
      const f = fit(cols, W, H)
      gl.viewport(0, 0, W, H)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)
      gl.uniform2f(uSize, W, H)
      gl.uniform3f(uFit, f.s, f.ox, f.oy)
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, flagBuffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, flags)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, NN)
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', lost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
