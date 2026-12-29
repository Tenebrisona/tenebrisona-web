import { readFileSync, readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TableEngine } from '../src/audio/TableEngine'
import { ACOUSTIC_IDS, acousticBars } from '../src/audio/acoustics'
import { CHASE_DISTANCES } from '../src/audio/chase.types'
import { CEILING, ceilingCurve } from '../src/audio/limiter'
import { CHASE_SPOTS, SANITY_SOUNDS, SANITY_STOPS, SHORTEST_RAMP, VACUUM_SECONDS, chaseBpm, safeRamp, sanityThreshold } from '../src/audio/table-rules'
import { FakeContext, installFakeAudio } from './fake-audio'

describe('acoustics', () => {
  it('draws what each filter lets through', () => {
    expect(new Set(acousticBars('original', 8))).toEqual(new Set([1]))
    const door = acousticBars('door', 20)
    expect(door[0]).toBeGreaterThan(0.95)
    expect(door[19]).toBeLessThan(0.05)
    const [low, high] = [acousticBars('gramophone', 41), acousticBars('telephone', 41)].map((bars) => bars.indexOf(Math.max(...bars)))
    expect(low).toBeLessThan(high)
  })
})

describe('sanity', () => {
  it('changes at the limits of the app', () => {
    expect([99, 50, 49, 20, 19, 10, 9, 0].map(sanityThreshold)).toEqual(['normal', 'normal', 'stressed', 'stressed', 'broken', 'broken', 'abyss', 'abyss'])
  })
  it('gives each stop of the page its own sound', () => {
    expect(SANITY_STOPS.map(({ value }) => value)).toEqual([75, 42, 16, 6])
    for (const { value, threshold } of SANITY_STOPS) expect(sanityThreshold(value)).toBe(threshold)
  })
  it('gets darker as it falls', () => {
    const cutoffs = SANITY_STOPS.map(({ threshold }) => SANITY_SOUNDS[threshold].cutoff)
    expect(cutoffs).toEqual([...cutoffs].sort((a, b) => b - a))
    expect(SANITY_SOUNDS.broken.skips).toBe(true)
    expect(SANITY_SOUNDS.abyss.whispers).toBe('sharp')
  })
})

describe('chase', () => {
  it('goes from 108 to 172 beats a minute', () => {
    expect([5, 4, 3, 2, 1].map((distance) => chaseBpm(distance as 1))).toEqual([108, 116, 134, 146, 172])
  })
  it('closes in: louder, brighter and wider', () => {
    for (const distance of CHASE_DISTANCES.slice(0, -1)) {
      const [near, far] = [CHASE_SPOTS[distance], CHASE_SPOTS[(distance + 1) as 2]]
      expect(near.pursuer.level).toBeGreaterThan(far.pursuer.level)
      expect(near.pursuer.cutoff).toBeGreaterThan(far.pursuer.cutoff)
      expect(near.width).toBeGreaterThanOrEqual(far.width)
    }
  })
})

describe('no clicks', () => {
  it('never jumps', () => {
    expect(safeRamp(0)).toBe(SHORTEST_RAMP)
    expect(VACUUM_SECONDS).toBeGreaterThanOrEqual(SHORTEST_RAMP)
  })
  it('never leaves full scale', () => {
    expect(Math.max(...ceilingCurve())).toBeLessThanOrEqual(CEILING)
  })
})

describe('the table', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    installFakeAudio()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('goes through every control, and each change of gain is a ramp', async () => {
    const ctx = new FakeContext()
    const table = new TableEngine(ctx as unknown as AudioContext)
    table.setBed('waltz')
    for (const threshold of ['stressed', 'broken', 'abyss', 'broken', 'normal'] as const) table.setSanity(threshold)
    for (const level of [2, 3, 2, 1, 3] as const) table.setMythos(level)
    table.setVacuum(true)
    table.setVacuum(false)
    for (const id of ACOUSTIC_IDS) table.setAcoustics(id)
    table.setAcoustics('original')
    table.setPrivateWhispers(true)
    table.setPrivateWhispers(false)
    table.setBed('cosmic')
    table.setBed('none')
    for (const result of ['success', 'fail', null] as const) {
      table.holdPush()
      table.endPush(result)
      vi.advanceTimersByTime(6000)
    }
    for (const distance of [5, 3, 1] as const) table.setChase(distance)
    table.endChase('escaped')
    table.setChase(2)
    table.endChase('caught')
    table.setVolume(0.3)
    table.setMuted(true)
    table.setVolume(0.8)
    table.setMuted(false)
    const end = table.destroy()
    await vi.advanceTimersByTimeAsync(1000)
    await end

    // The context belongs to the page, and the next sound uses it
    expect(ctx.state).toBe('running')
    // A value set directly on a gain that already plays would click
    expect(ctx.jumps).toEqual([])
  })

  it('has a file for each recording it plays, with its source', async () => {
    const table = new TableEngine(new FakeContext() as unknown as AudioContext)
    await table.prepare()
    const asked = vi.mocked(fetch).mock.calls.map(([url]) => String(url).split('/').at(-1)!.split('?')[0])
    const files = readdirSync('src/audio/recordings').filter((file) => file.endsWith('.mp3'))
    const credits = readFileSync('src/audio/recordings/CREDITS.md', 'utf8')
    for (const file of files) expect(credits).toContain(`\`${file}\``)
    for (const file of asked) expect(files).toContain(file)
  })

  it('cuts everything in 50 ms with the Vacuum', () => {
    const ctx = new FakeContext()
    const table = new TableEngine(ctx as unknown as AudioContext)
    ctx.ramps.length = 0
    table.setVacuum(true)
    expect(ctx.ramps).toContainEqual({ value: 0, at: ctx.currentTime + 0.05 })
  })
})
