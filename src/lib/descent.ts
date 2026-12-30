import { SANITY_STOPS } from '../audio/table-rules'

const LAST = SANITY_STOPS.length - 1
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value))
/** 0 at `from`, 1 at `to`, and soft at both ends. */
export const ease = (from: number, to: number, value: number) => {
  const x = clamp((value - from) / (to - from), 1)
  return x * x * (3 - 2 * x)
}

/**
 * Pictures of the record, from clean to the eye: public/scenes/disc-<shape>-<number>.webp. They follow the fall and not
 * the scroll, so none is spent where the record rests. Up to WHOLE_FRAMES the record is in one piece and its label is
 * blank, because the page prints the label itself while it spins. Where the arm is, they are transparent.
 */
export const RECORD_FRAMES = 91
export const WHOLE_FRAMES = 30
export type RecordShape = 'wide' | 'tall'
export const recordFrame = (shape: RecordShape, index: number) => `/scenes/disc-${shape}-${String(index).padStart(2, '0')}.webp`
/** The clean record with its label, for before the film and in place of it. */
export const recordStill = (shape: RecordShape) => `/scenes/disc-${shape}-still.webp`
/** A few pictures along the whole way, which are read first and never let go. */
export const KEY_STEP = 10

/** The order to read the pictures in: the key ones first, so that the record already breaks while the rest arrives. */
export function readingOrder(count: number): number[] {
  const order = new Set<number>()
  for (const step of [KEY_STEP, 5, 2, 1]) for (let i = 0; i < count; i += step) order.add(i)
  return [...order]
}

/** From how much of the section was scrolled, 0 to 1, to the state of Sanity, 0 to 3. It rests at each one. */
export function fallAt(progress: number): number {
  const steady = clamp(progress * (LAST + 0.7) - 0.35, LAST)
  const from = Math.min(Math.floor(steady), LAST - 1)
  return from + ease(0.2, 0.8, steady - from)
}

/** The average of the group on the way between two stops. */
export function sanityAt(fall: number): number {
  const from = Math.min(Math.floor(clamp(fall, LAST)), LAST - 1)
  const [a, b] = [SANITY_STOPS[from].value, SANITY_STOPS[from + 1].value]
  return Math.round(a + (b - a) * (clamp(fall, LAST) - from))
}

/* The record alive while the page is still. */

const TURN_SPEED = 2.6
/** The part of the scroll where the platter jams, before the first crack. */
const JAM = [0.35, 0.418] as const
/** One pass of the needle over the crack: it drags the record along, and is thrown back. */
const SKIP_SECONDS = 1.15
const SKIP_ANGLE = 0.075

export interface RecordMotion {
  /** How far the record turned from where its pictures have it, in radians. */
  turn: number
  /** From 0, a dead eye, to 1. */
  gaze: number
}

/** Spins the whole record, makes the broken one skip in place, and wakes the eye. Call it once for each picture of the screen. */
export function createRecordMotion() {
  let spun = 0
  let time = 0
  return (progress: number, dt: number): RecordMotion => {
    time += dt
    const fall = fallAt(progress)
    const jam = ease(...JAM, progress)
    // A warped record drags on each lap
    if (jam === 0) spun += TURN_SPEED * dt * (1 + 0.3 * clamp(fall, 1) * Math.sin(spun))
    if (jam === 1) spun = 0
    if (spun > Math.PI) spun -= 2 * Math.PI
    const pass = (time % SKIP_SECONDS) / SKIP_SECONDS
    const skip = pass < 0.86 ? ease(0, 0.86, pass) : 1 - ease(0.86, 1, pass)
    return { turn: spun * (1 - jam) + skip * SKIP_ANGLE * jam * (1 - ease(2, 2.7, fall)), gaze: ease(2.55, 3, fall) }
  }
}

/* The camera of the pictures, the same numbers of the 3D scene. */

const SENSOR = 36
const RECORD_HEIGHT = 0.0176
const mix = (a: number, b: number, t: number) => a + (b - a) * t
type Vec3 = [number, number, number]
const cross = ([a, b, c]: Vec3, [x, y, z]: Vec3): Vec3 => [b * z - c * y, c * x - a * z, a * y - b * x]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: Vec3): Vec3 => a.map((n) => n / Math.hypot(...a)) as Vec3

/** Columns of a 3x3 matrix, as WebGL reads them. */
export type Matrix = number[]

function recordView(shape: RecordShape, fall: number) {
  const up = ease(0, LAST, fall)
  const isWide = shape === 'wide'
  const elevation = (mix(isWide ? 21 : 30, 86, up) * Math.PI) / 180
  const azimuth = (mix(isWide ? -112 : -104, -90, up) * Math.PI) / 180
  const distance = isWide ? mix(0.52, 0.86, up) : mix(0.78, 1, up)
  const target: Vec3 = isWide ? [mix(0.02, 0, up), 0, mix(0.02, 0, up)] : [0, 0, 0]
  const lens = isWide ? 50 : mix(66, 78, up)
  const shift = isWide ? [mix(-0.13, -0.19, up), mix(0.03, 0, up)] : [0, mix(0.02, 0.03, up)]
  const aspect = isWide ? 1.6 : 800 / 1400

  const away: Vec3 = [Math.cos(azimuth) * Math.cos(elevation), Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation)]
  const camera = target.map((n, i) => n + away[i] * distance) as Vec3
  return { away, camera, lens, shift, aspect }
}

/** Where the camera is, in metres from the middle of the record. */
export function recordCamera(shape: RecordShape, fall: number): Vec3 {
  const [x, y, z] = recordView(shape, fall).camera
  return [x, y, z - RECORD_HEIGHT]
}

/** From a point on the plane of the record, in metres from its middle, to a point of the picture, 0 to 1 from its lower left corner. */
export function recordPlane(shape: RecordShape, fall: number): Matrix {
  const { away, camera, lens, shift, aspect } = recordView(shape, fall)
  const right = unit(cross([-away[0], -away[1], -away[2]], [0, 0, 1]))
  const above = cross(away, right)
  // The three columns: a step along x, a step along y, and the middle of the record
  const steps: Vec3[] = [[1, 0, 0], [0, 1, 0], [-camera[0], -camera[1], RECORD_HEIGHT - camera[2]]]
  return steps.flatMap((step) => {
    const depth = -dot(away, step)
    const x = (dot(right, step) * lens) / SENSOR
    const y = (dot(above, step) * lens) / SENSOR
    return [(0.5 - shift[0]) * depth + x, 0.5 * depth + (y - shift[1] * depth) * aspect, depth]
  })
}

export function invert([a, b, c, d, e, f, g, h, i]: Matrix): Matrix {
  const [A, B, C] = [e * i - f * h, f * g - d * i, d * h - e * g]
  const k = 1 / (a * A + b * B + c * C)
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((n) => n * k)
}
