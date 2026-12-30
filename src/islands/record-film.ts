import { KEY_STEP, RECORD_FRAMES, WHOLE_FRAMES, ease, fallAt, invert, readingOrder, recordCamera, recordFrame, recordPlane } from '../lib/descent'
import type { RecordMotion, RecordShape } from '../lib/descent'

const AT_ONCE = 6
/** More at a time would open pictures that a fast page already left behind. */
const OPEN_AT_ONCE = 3
/** Pictures kept in the graphics card, besides the key ones: the ones around the page, and what it just passed. */
const NEARBY = 12
const LABEL = '/scenes/disc-label.webp'
/** How the 3D scene had the label when the pictures were made, in radians. */
const LABEL_TURN = 7.17

const VERTEX = `
attribute vec2 position;
varying vec2 at;
void main() {
  at = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`

/*
 * Two pictures around the point of the fall, each one moved to the camera of that point, so that only what really
 * changed between them has to blend. Then the record turns under a light that stays: a whole one through its label and
 * the sheen of its grooves, a broken one as it is, since it only skips by some degrees.
 */
const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform sampler2D first, second, label;
uniform mat3 toPlane, toFirst, toSecond;
uniform vec4 cover;
uniform vec2 isWhole;
uniform vec3 camera;
uniform float blend, turn, labelTurn, warp, fall, gaze, time;

vec2 project(mat3 m, vec2 p) { vec3 q = m * vec3(p, 1.0); return q.xy / q.z; }
vec2 spin(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
vec4 look(sampler2D film, vec2 uv) { return texture2D(film, vec2(uv.x, 1.0 - uv.y)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// The warp of the 3D scene: how high the record rises here, and so where on the record this point really is
vec2 lifted(vec2 plane) {
  vec2 p = plane;
  for (int i = 0; i < 2; i++) {
    float r = min(length(p) / 0.127, 1.0), t = atan(p.y, p.x) + labelTurn;
    float high = warp * r * r * (0.0125 * sin(2.0 * t + 0.7) + 0.0055 * r * sin(5.0 * t + 3.0 * fall) + 0.007);
    p = plane + (camera.xy - plane) * high / camera.z;
  }
  return p;
}

vec3 frame(sampler2D film, mat3 toFilm, float whole, vec2 plane) {
  vec4 still = look(film, project(toFilm, plane));
  float radius = length(plane);
  // The arm and the spindle are over the record, and do not turn with it
  float isFree = smoothstep(0.6, 0.95, still.a);

  if (whole < 0.5) {
    // The spindle goes into the dark of the pupil
    still.rgb *= 1.0 - gaze * (1.0 - smoothstep(0.012, 0.016, radius)) * (1.0 - isFree);
    vec4 turned = look(film, project(toFilm, spin(plane, turn)));
    return mix(still.rgb, turned.rgb, isFree * smoothstep(0.6, 0.95, turned.a) * (1.0 - smoothstep(0.136, 0.145, radius)));
  }

  vec2 lie = lifted(plane);
  radius = length(lie);
  vec2 own = spin(lie, labelTurn + turn);
  vec3 ink = pow(texture2D(label, vec2(own.x, -own.y) / 0.09 + 0.5).rgb, vec3(2.2));
  // How the lamp shows ink next to the blank paper, measured on the 3D scene
  vec3 printed = still.rgb * vec3(0.92, 0.82, 0.37) * pow(ink / 0.3 + 0.001, vec3(0.3, 0.19, 0.03));
  float edge = fwidth(radius);
  vec3 color = mix(still.rgb, printed, isFree * (1.0 - smoothstep(0.0445 - edge, 0.0445 + edge, radius)));

  // No groove is perfect: the light runs along them as they pass, and catches the dust
  float around = atan(own.y, own.x);
  float sheen = 0.5 * sin(around * 2.0 + 0.7) + 0.3 * sin(around * 5.0 + radius * 260.0) + 0.2 * sin(around * 11.0 - radius * 700.0);
  float grooves = smoothstep(0.05, 0.056, radius) * (1.0 - smoothstep(0.119, 0.1235, radius)) * isFree;
  vec2 cell = vec2(floor(around * 90.0), floor(radius * 900.0));
  float dust = step(0.9965, hash(cell)) * hash(cell + 7.0);
  float light = dot(still.rgb, vec3(0.3, 0.6, 0.1));
  return color * (1.0 + 0.2 * sheen * grooves) + dust * grooves * light * 0.55;
}

void main() {
  vec2 uv = at * cover.xy + cover.zw;
  vec2 plane = project(toPlane, uv);
  // The eye looks around, and its slit breathes
  float inside = 1.0 - smoothstep(0.0, 0.082, length(plane));
  vec2 glance = vec2(sin(time * 0.43) + 0.6 * sin(time * 1.13 + 1.0), 0.6 * sin(time * 0.37 + 2.0)) * 0.0042;
  float slit = exp(-dot(plane, plane) / 0.0011);
  plane -= gaze * (glance * inside + vec2(plane.x * slit * (0.22 + 0.2 * sin(time * 0.9)), 0.0));
  gl_FragColor = vec4(mix(frame(first, toFirst, isWhole.x, plane), frame(second, toSecond, isWhole.y, plane), blend), 1.0);
}`

function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, `#extension GL_OES_standard_derivatives : enable\n${FRAGMENT}`]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/**
 * The film of the record. The page is its projector: `draw` shows any point of the scroll, from 0 to 1, with the record
 * turned as told. Null when the graphics card cannot help, and then the picture of the clean record stays.
 */
export function createRecordFilm(canvas: HTMLCanvasElement, onReady: (isReady: boolean) => void) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null
  const program = build(gl)
  if (!program) return null

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'position'))
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'position'), 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(
    ['first', 'second', 'label', 'toPlane', 'toFirst', 'toSecond', 'cover', 'isWhole', 'blend', 'turn', 'labelTurn', 'camera', 'warp', 'fall', 'gaze', 'time'].map((name) => [name, gl.getUniformLocation(program, name)])
  )
  gl.uniform1i(at.first, 0)
  gl.uniform1i(at.second, 1)
  gl.uniform1i(at.label, 2)
  gl.uniform1f(at.labelTurn, LABEL_TURN)

  let shape: RecordShape | null = null
  let files: (Blob | undefined)[] = []
  /** The last used one is at the end. */
  let textures = new Map<number, WebGLTexture>()
  let opening = new Set<number>()
  let hasLabel = false
  let isGone = false
  let time = 0

  const upload = (image: ImageBitmap, unit: number, isSmooth: boolean) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, isSmooth ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    if (isSmooth) gl.generateMipmap(gl.TEXTURE_2D)
    image.close()
    return texture
  }
  const fetchFile = async (url: string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    return response.blob()
  }
  // The arm is transparent, and its colours have to survive that
  const decode = (file: Blob) => createImageBitmap(file, { premultiplyAlpha: 'none' })

  /** Decodes one picture away from the page, and gives it to the graphics card. */
  const open = async (index: number) => {
    const file = files[index]
    if (!file || textures.has(index) || opening.has(index)) return
    const [mine, waiting] = [textures, opening]
    waiting.add(index)
    try {
      const image = await decode(file)
      if (isGone || mine !== textures) return image.close()
      mine.set(index, upload(image, 3, false))
      const spare = [...mine.keys()].filter((key) => key % KEY_STEP !== 0)
      for (const key of spare.slice(0, Math.max(0, spare.length - NEARBY))) {
        gl.deleteTexture(mine.get(key)!)
        mine.delete(key)
      }
    } catch {
      // The nearest picture takes its place
    } finally {
      waiting.delete(index)
    }
  }

  const read = async (reading: RecordShape) => {
    const mine = files
    const queue = readingOrder(RECORD_FRAMES)
    const isOld = () => isGone || mine !== files
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      while (queue.length > 0 && !isOld()) {
        const index = queue.shift()!
        try {
          mine[index] = await fetchFile(recordFrame(reading, index))
        } catch {
          continue
        }
        if (index % KEY_STEP === 0 && !isOld()) await open(index)
      }
    }))
  }
  fetchFile(LABEL).then(decode).then((image) => {
    if (isGone) return image.close()
    upload(image, 2, true)
    hasLabel = true
  }).catch(() => {})

  const nearest = (index: number) => {
    for (let away = 0; away < RECORD_FRAMES; away++) {
      for (const key of [index - away, index + away]) if (textures.has(key)) return key
    }
    return null
  }
  /** Binds a picture, and marks it as used. */
  const show = (index: number, unit: number) => {
    const texture = textures.get(index)!
    textures.delete(index)
    textures.set(index, texture)
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
  }
  const pointOf = (index: number) => (index / (RECORD_FRAMES - 1)) * 3

  let isReady = false
  const setReady = (next: boolean) => {
    if (next === isReady) return
    isReady = next
    onReady(next)
  }
  const handleLoss = () => {
    isGone = true
    setReady(false)
  }
  canvas.addEventListener('webglcontextlost', handleLoss)

  return {
    resize(width: number, height: number) {
      const next: RecordShape = width / height < 1 ? 'tall' : 'wide'
      // The pictures have 900 lines on a wide screen. More than that would only cost time
      const density = Math.min(devicePixelRatio, 2, Math.max(1, 1440 / width))
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
      gl.viewport(0, 0, canvas.width, canvas.height)
      // Covers the canvas, with the record always in sight when the sides are cut
      const picture = next === 'wide' ? 1.6 : 800 / 1400
      const [x, y] = [Math.min(1, width / height / picture), Math.min(1, picture / (width / height))]
      gl.uniform4f(at.cover, x, y, (1 - x) * (next === 'wide' ? 0.78 : 0.5), (1 - y) / 2)
      if (next === shape) return
      shape = next
      for (const texture of textures.values()) gl.deleteTexture(texture)
      textures = new Map()
      opening = new Set()
      files = []
      void read(next)
    },
    draw(progress: number, dt: number, { turn, gaze }: RecordMotion) {
      if (isGone || !shape || !hasLabel) return
      time += dt
      const fall = fallAt(progress)
      const point = (fall / 3) * (RECORD_FRAMES - 1)
      const index = Math.min(RECORD_FRAMES - 2, Math.floor(point))
      for (const ahead of [0, 1, 2, -1, 3, -2, 4, -3, 5]) if (opening.size < OPEN_AT_ONCE) void open(index + ahead)
      const from = nearest(index)
      if (from === null) return
      const to = from === index && textures.has(index + 1) ? index + 1 : from
      show(from, 0)
      show(to, 1)
      gl.uniformMatrix3fv(at.toPlane, false, invert(recordPlane(shape, fall)))
      gl.uniformMatrix3fv(at.toFirst, false, recordPlane(shape, pointOf(from)))
      gl.uniformMatrix3fv(at.toSecond, false, recordPlane(shape, pointOf(to)))
      gl.uniform2f(at.isWhole, +(from <= WHOLE_FRAMES), +(to <= WHOLE_FRAMES))
      gl.uniform1f(at.blend, to === from ? 0 : point - index)
      gl.uniform3fv(at.camera, recordCamera(shape, fall))
      gl.uniform1f(at.warp, ease(0, 1, fall))
      gl.uniform1f(at.fall, fall)
      gl.uniform1f(at.turn, turn)
      gl.uniform1f(at.gaze, gaze)
      gl.uniform1f(at.time, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      setReady(true)
    },
    destroy() {
      isGone = true
      canvas.removeEventListener('webglcontextlost', handleLoss)
      for (const texture of textures.values()) gl.deleteTexture(texture)
      textures.clear()
      files = []
    }
  }
}
