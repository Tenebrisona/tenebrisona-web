import { SANITY_STOPS } from '../audio/table-rules'

const LAST = SANITY_STOPS.length - 1
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value))

/** Pictures of the record, from clean to the eye: public/scenes/record-<shape>-<number>.webp. */
export const RECORD_FRAMES = 61
export type RecordShape = 'wide' | 'tall'
export const recordFrame = (shape: RecordShape, index: number) => `/scenes/record-${shape}-${String(index).padStart(2, '0')}.webp`

/** The order to read the pictures in: a few along the whole way first, so that the record already breaks while the rest arrives. */
export function readingOrder(count: number): number[] {
  const order = new Set<number>()
  for (const step of [12, 4, 2, 1]) for (let i = 0; i < count; i += step) order.add(i)
  return [...order]
}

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
