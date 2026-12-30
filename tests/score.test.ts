import { describe, expect, it } from 'vitest'
import { SCORE, scorePath } from '../src/lib/score'

describe('the score of a scene', () => {
  it.each(['cello', 'choir', 'drums'] as const)('keeps every stroke inside its line (%s)', (layer) => {
    const strokes = [...scorePath(layer).matchAll(/M(\d+) ([\d.]+)V([\d.]+)/g)].map((match) => match.slice(1).map(Number))
    expect(strokes.length).toBe(SCORE.width / 5)
    for (const [x, top, bottom] of strokes) {
      expect(x).toBeLessThan(SCORE.width)
      expect(top).toBeGreaterThanOrEqual(0)
      expect(bottom).toBeLessThanOrEqual(SCORE.height)
      expect(bottom).toBeGreaterThan(top)
    }
  })
})
