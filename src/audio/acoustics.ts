/** Where a sound of the library seems to come from: the filters of the presets of the app, without its worn machine. */
export const ACOUSTICS = {
  original: null,
  gramophone: { type: 'bandpass', frequency: 900, level: 2 },
  telephone: { type: 'bandpass', frequency: 1900, level: 2 },
  door: { type: 'lowpass', frequency: 450, level: 1 }
} as const satisfies Record<string, { type: 'bandpass' | 'lowpass'; frequency: number; level: number } | null>
export type AcousticId = keyof typeof ACOUSTICS
export const ACOUSTIC_IDS = Object.keys(ACOUSTICS) as AcousticId[]

/** The Q of each filter in a row. Two leave about an octave, and a low-pass takes its Q in dB. */
export const ACOUSTIC_STAGES = { bandpass: [0.9, 0.9], lowpass: [-3] } as const

const LOWEST = 60
const HIGHEST = 9000

/** How much of each frequency passes, from 0 to 1, from the lowest to the highest that matter. For the drawing. */
export function acousticBars(id: AcousticId, count: number): number[] {
  const filter = ACOUSTICS[id]
  return Array.from({ length: count }, (_, i) => {
    if (!filter) return 1
    const w = (LOWEST * (HIGHEST / LOWEST) ** (i / (count - 1))) / filter.frequency
    const stages = ACOUSTIC_STAGES[filter.type]
    const q = filter.type === 'lowpass' ? 10 ** (stages[0] / 20) : stages[0]
    const fall = Math.hypot(1 - w * w, w / q)
    return ((filter.type === 'lowpass' ? 1 : w / q) / fall) ** stages.length
  })
}
