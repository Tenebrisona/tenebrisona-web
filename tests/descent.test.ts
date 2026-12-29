import { describe, expect, it } from 'vitest'
import { SANITY_STOPS, sanityThreshold } from '../src/audio/table-rules'
import { cameraAt, fallAt, sanityAt } from '../src/lib/descent'

const steps = Array.from({ length: 201 }, (_, i) => i / 200)

describe('the fall', () => {
  it('starts clean, ends in the abyss, and never goes back up', () => {
    expect([fallAt(-1), fallAt(0), fallAt(1), fallAt(2)]).toEqual([0, 0, 3, 3])
    const falls = steps.map(fallAt)
    for (let i = 1; i < falls.length; i++) expect(falls[i]).toBeGreaterThanOrEqual(falls[i - 1])
  })
  it('shows the numbers of the table, and rests at each one', () => {
    SANITY_STOPS.forEach(({ value, threshold }, i) => {
      expect(sanityAt(i)).toBe(value)
      expect(sanityThreshold(sanityAt(i))).toBe(threshold)
      expect(steps.filter((step) => fallAt(step) === i).length).toBeGreaterThan(15)
    })
  })
  it('rises from the needle until it faces the eye', () => {
    for (const shape of [0.46, 1, 1.6, 2.4]) {
      const tilts = [0, 1, 2, 3].map((fall) => cameraAt(fall, shape).tilt)
      expect(tilts).toEqual([...tilts].sort((a, b) => b - a))
      expect(tilts[3]).toBe(0)
    }
  })
  it('keeps the whole eye on the screen', () => {
    for (const shape of [0.46, 0.75, 1, 1.6, 2.4]) {
      const { place, distance, zoom } = cameraAt(3, shape)
      expect(Math.abs(place[0]) + zoom / distance).toBeLessThan(shape * 1.02)
      expect(Math.abs(place[1]) + zoom / distance).toBeLessThan(1)
    }
  })
})
