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

/** Degrees of the arm over the record: the needle walks from the edge to the label, as a side plays. */
export function armAngle(fall: number): number {
  const [toCenter, length] = [Math.hypot(ARM.x, ARM.y), ARM.length]
  const needle = 92 - 46 * (clamp(fall, LAST) / LAST)
  const open = Math.acos((toCenter ** 2 + length ** 2 - needle ** 2) / (2 * toCenter * length))
  // Rounded, because two engines may disagree about the last digits of an arc, and the page would not match itself
  return Math.round((((Math.atan2(-ARM.y, -ARM.x) - open) * 180) / Math.PI) * 100) / 100
}

/** Where the arm turns, and how long it is, in hundredths of the radius of the record. */
export const ARM = { x: 110, y: -90, length: 116 } as const
