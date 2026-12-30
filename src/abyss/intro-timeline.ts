/**
 * The opening, as a pure function of time: a dive between the stars towards something that
 * hides them and comes closer, all black until an eye opens in it, and the pupil
 * that grows until it is an eclipse. Each part starts before the last one ends.
 * Every value goes from 0 to 1 unless noted.
 */
export const INTRO_SECONDS = 9
/** From here on there is only the eclipse. A hurried opening starts here, and the eye never opens in a flash. */
export const ECLIPSE_AT = 5.3
/** How long the rest takes when the opening is hurried by a click or was already seen, as after a reload. */
export const HURRIED_SECONDS = 1

/** The site is read, and not only watched: its opening leaves out the first dark second, and runs faster. */
export const SITE_OPENING = { startAt: 1, rate: 1.7 }

export interface IntroPose {
  stars: number
  /** Speed of the fall, from 1 down to 0. */
  fall: number
  /** The clouds between the stars. */
  haze: number
  /** How close the body is: from far away to its place. Never 0. */
  loom: number
  /** The eyelids, from a closed line to the whole circle. */
  lid: number
  /** The light of the iris. Comes and goes. */
  iris: number
  /** The pupil, from a slit to the whole eye. */
  pupil: number
  /** Where the eye looks, from -1 to 1. */
  gaze: number
  /** The light around the eclipse. */
  corona: number
  arms: number
  /** The ring of light that leaves the eclipse as it forms. */
  shock: number
  title: number
  /** Position of the single highlight that crosses the title. */
  gleam: number
  dock: number
  dockItems: [number, number, number, number]
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const span = (t: number, start: number, end: number) => clamp01((t - start) / (end - start))
const easeOut = (x: number) => 1 - (1 - x) ** 3
const easeInOut = (x: number) => x * x * (3 - 2 * x)
const ramp = (t: number, start: number, end: number) => easeInOut(span(t, start, end))

export function introPose(t: number): IntroPose {
  return {
    stars: easeOut(span(t, 0, 0.9)),
    fall: 1 - ramp(t, 1.9, ECLIPSE_AT),
    haze: easeOut(span(t, 0.1, 4)),
    loom: 0.34 + 0.66 * easeInOut(span(t, 0, ECLIPSE_AT)) ** 0.8,
    // The body stays all black until it is close, and then opens in one movement
    lid: ramp(t, 2.4, 3.6),
    iris: ramp(t, 2.2, 2.6) * (1 - ramp(t, 4.85, ECLIPSE_AT)),
    pupil: ramp(t, 4.35, ECLIPSE_AT - 0.05),
    gaze: -0.85 * ramp(t, 3.1, 3.28) + 1.5 * ramp(t, 3.62, 3.82) - 0.65 * ramp(t, 4.08, 4.24),
    corona: easeOut(span(t, ECLIPSE_AT - 0.2, 6.4)),
    arms: easeOut(span(t, ECLIPSE_AT, 8.6)),
    shock: easeOut(span(t, ECLIPSE_AT, 7.4)),
    title: ramp(t, 5.7, 7.5),
    gleam: ramp(t, 7.1, INTRO_SECONDS),
    dock: easeOut(span(t, 7.3, 7.9)),
    dockItems: [0, 1, 2, 3].map((i) => easeOut(span(t, 7.4 + i * 0.17, 8.3 + i * 0.17))) as IntroPose['dockItems']
  }
}
