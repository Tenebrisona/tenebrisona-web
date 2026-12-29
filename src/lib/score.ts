/** The drawing of the layers of a scene: one stroke for each slice of time, as tall as the sound. */
export const SCORE = { width: 1200, height: 100, bars: 8 } as const
export type ScoreLayer = 'waltz' | 'drone' | 'heart'

const STEP = 5
/** How a blow rises at once and dies away. `x` and `at` are in bars. */
const blow = (x: number, at: number, length: number) => (x < at ? 0 : Math.exp(-(x - at) / length))

const SHAPES: Record<ScoreLayer, (bar: number, inBar: number) => number> = {
  // One strong beat and two light ones
  waltz: (bar, x) => 0.12 + 0.7 * blow(x, 0, 0.12) + 0.42 * blow(x, 1 / 3, 0.08) + 0.36 * blow(x, 2 / 3, 0.08) + 0.08 * Math.sin((bar + x) * 23),
  // Two notes almost equal, which beat slowly against each other
  drone: (bar, x) => 0.42 + 0.26 * Math.cos(((bar + x) / SCORE.bars) * Math.PI * 4) + 0.06 * Math.cos((bar + x) * Math.PI * 9),
  // Two strokes, and the silence before the next ones
  heart: (_, x) => 0.03 + [0, 0.5].reduce((sum, at) => sum + 0.92 * blow(x, at, 0.035) * +(x < at + 0.14) + 0.6 * blow(x, at + 0.15, 0.03), 0)
}

/** It ends as it starts, so two copies side by side can run forever. */
export function scorePath(layer: ScoreLayer): string {
  const middle = SCORE.height / 2
  let path = ''
  for (let x = 0; x < SCORE.width; x += STEP) {
    const time = (x / SCORE.width) * SCORE.bars
    const bar = Math.floor(time)
    const half = Math.min(1, Math.max(0.02, SHAPES[layer](bar, time - bar))) * (middle - 4)
    path += `M${x + 2} ${(middle - half).toFixed(1)}V${(middle + half).toFixed(1)}`
  }
  return path
}
