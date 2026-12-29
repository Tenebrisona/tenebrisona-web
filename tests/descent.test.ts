import { describe, expect, it } from 'vitest'
import { SANITY_STOPS, sanityThreshold } from '../src/audio/table-rules'
import { ARM, armAngle, fallAt, sanityAt } from '../src/lib/descent'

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
  it('keeps the needle on the record, from the edge to the label', () => {
    const needle = (fall: number) => {
      const angle = (armAngle(fall) * Math.PI) / 180
      return Math.hypot(ARM.x + ARM.length * Math.cos(angle), ARM.y + ARM.length * Math.sin(angle))
    }
    expect(needle(0)).toBeCloseTo(92, 0)
    expect(needle(3)).toBeCloseTo(46, 0)
  })
})
