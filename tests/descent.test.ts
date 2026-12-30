import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SANITY_STOPS, sanityThreshold } from '../src/audio/table-rules'
import { RECORD_FRAMES, fallAt, readingOrder, recordFrame, sanityAt } from '../src/lib/descent'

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
  it('has every picture of the record, wide and tall', () => {
    for (let i = 0; i < RECORD_FRAMES; i++) {
      for (const shape of ['wide', 'tall'] as const) expect(existsSync(`public${recordFrame(shape, i)}`), recordFrame(shape, i)).toBe(true)
    }
  })
  it('reads each picture once, and the whole way before the details', () => {
    const order = readingOrder(RECORD_FRAMES)
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: RECORD_FRAMES }, (_, i) => i))
    expect(order.slice(0, 6)).toEqual([0, 12, 24, 36, 48, 60])
  })
})
