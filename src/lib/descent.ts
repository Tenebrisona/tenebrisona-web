import { SANITY_STOPS } from '../audio/table-rules'

const LAST = SANITY_STOPS.length - 1
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value))

/** From how much of the section was scrolled, 0 to 1, to the state of Sanity, 0 to 3. It rests at each one. */
export function fallAt(progress: number): number {
  const steady = clamp(progress * (LAST + 0.7) - 0.35, LAST)
  const from = Math.min(Math.floor(steady), LAST - 1)
  const between = clamp((steady - from - 0.2) / 0.6, 1)
  return from + between * between * (3 - 2 * between)
}

/** The average of the group on the way between two stops. */
export function sanityAt(fall: number): number {
  const from = Math.min(Math.floor(clamp(fall, LAST)), LAST - 1)
  const [a, b] = [SANITY_STOPS[from].value, SANITY_STOPS[from + 1].value]
  return Math.round(a + (b - a) * (clamp(fall, LAST) - from))
}

interface Camera {
  /** Where the hole of the record is, from the middle of the scene, in halves of its height. */
  place: [number, number]
  /** Radians from above: 0 looks straight down, and a quarter of a turn would be level with the record. */
  tilt: number
  /** In radii of the record. */
  distance: number
  zoom: number
}

const LEVEL = 1.17
const mix = (from: number, to: number, at: number) => from + (to - from) * at

/** It starts beside the needle, and rises until it faces what the record became. `shape` is the width over the height. */
export function cameraAt(fall: number, shape: number): Camera {
  const at = clamp(fall / LAST, 1)
  const rise = at * at * (3 - 2 * at)
  // A tall screen has the text over and under the scene. A wide one has it at the left
  const wide = clamp((shape - 0.8) / 0.5, 1)
  const across = Math.min(shape, 1.9)
  const aside = mix(0, across * 0.36, wide)
  // The eye gets smaller before it leaves by the side, or goes under the text of a tall screen
  const eyeZoom = Math.min(mix(Math.min(across * 2.3, 1.2), 2.1, wide), (shape - aside) * 2.4)
  return {
    place: [aside, mix(mix(0.08, -0.12, wide), mix(0.08, -0.04, wide), rise)],
    tilt: LEVEL * (1 - rise),
    distance: mix(2, 2.4, rise),
    zoom: mix(mix(across * 1.75, 2.1, wide), eyeZoom, rise)
  }
}
