import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SANITY_STOPS, sanityThreshold } from '../src/audio/table-rules'
import { RECORD_FRAMES, WHOLE_FRAMES, createRecordMotion, fallAt, invert, readingOrder, recordFrame, recordPlane, recordStill, sanityAt } from '../src/lib/descent'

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
    for (const shape of ['wide', 'tall'] as const) expect(existsSync(`public${recordStill(shape)}`)).toBe(true)
    for (let i = 0; i < RECORD_FRAMES; i++) {
      for (const shape of ['wide', 'tall'] as const) expect(existsSync(`public${recordFrame(shape, i)}`), recordFrame(shape, i)).toBe(true)
    }
  })
  it('reads each picture once, and the whole way before the details', () => {
    const order = readingOrder(RECORD_FRAMES)
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: RECORD_FRAMES }, (_, i) => i))
    expect(order.slice(0, 6)).toEqual([0, 10, 20, 30, 40, 50])
  })
})

describe('the record at rest', () => {
  const play = (progress: number, seconds: number, motion = createRecordMotion()) =>
    Array.from({ length: seconds * 60 }, () => motion(progress, 1 / 60))

  it('spins while it is whole, all the way around', () => {
    const turns = play(0, 5).map(({ turn }) => turn)
    expect(Math.max(...turns)).toBeGreaterThan(3)
    expect(Math.min(...turns)).toBeLessThan(-3)
  })
  it('is where its pictures have it before the first crack, and then only skips', () => {
    const crack = steps.find((step) => fallAt(step) * WHOLE_FRAMES > WHOLE_FRAMES)!
    const motion = createRecordMotion()
    play(0, 3, motion)
    for (const { turn } of play(crack, 3, motion)) expect(Math.abs(turn)).toBeLessThan(0.08)
  })
  it('never jumps while the page goes down, but for the needle', () => {
    const motion = createRecordMotion()
    let last = motion(0, 0).turn
    for (let i = 0; i <= 600; i++) {
      const { turn } = motion(i / 600, 1 / 60)
      const step = Math.abs(turn - last)
      expect(Math.min(step, 2 * Math.PI - step)).toBeLessThan(0.35)
      last = turn
    }
  })
  it('ends still, with the eye awake', () => {
    const [last] = play(1, 1).slice(-1)
    expect(last.turn).toBeCloseTo(0)
    expect(last.gaze).toBe(1)
  })
  it.each([
    ['wide', 0, [[0.57988, 0.4307], [0.81771, 0.48641], [0.50045, 0.55675], [0.36874, 0.15986]]],
    ['wide', 1, [[0.61281, 0.46315], [0.82716, 0.52439], [0.55906, 0.65607], [0.41974, 0.1281]]],
    ['tall', 1, [[0.5, 0.50378], [0.72547, 0.52006], [0.46138, 0.58702], [0.292, 0.38498]]]
  ] as const)('looks from where the 3D scene does (%s, %i)', (shape, fall, seen) => {
    const project = (m: number[], x: number, y: number) => {
      const depth = m[2] * x + m[5] * y + m[8]
      return [(m[0] * x + m[3] * y + m[6]) / depth, (m[1] * x + m[4] * y + m[7]) / depth]
    }
    const plane = recordPlane(shape, fall)
    ;[[0, 0], [0.1, 0], [0, 0.1], [-0.1, -0.1]].forEach(([x, y], i) => {
      const [u, v] = project(plane, x, y)
      expect(u).toBeCloseTo(seen[i][0], 3)
      expect(v).toBeCloseTo(seen[i][1], 3)
      const [backX, backY] = project(invert(plane), u, v)
      expect(backX).toBeCloseTo(x, 6)
      expect(backY).toBeCloseTo(y, 6)
    })
  })
})
