import { SoundGraph, between, chain, filterNode, gainNode, noiseSource, oscillator, pick, softClipper, strike, swell } from './noise'
import { createTempo } from './heartbeat'
import { playImpact } from './stingers'
import type { FiniteOptions, RandomOptions, SoundHandle } from './types'
import type { ChaseStyle } from '../chase.types'

/**
 * The sounds of a chase. Each place has its own bodies: feet and breath, pistons and
 * wind, stone and earth, or something that does not count time as we do.
 */

const LEAD = 0.005
const CLICK_FREE = 0.003
/** A beat closer than this may already be on its way out, and stays as it is. */
const REACTION = 0.05

/** `pace` goes from 0, when they are far apart, to 1, when they are within reach. */
export interface PacedHandle extends SoundHandle {
  /** From the next beat on, over `seconds`. */
  setPace(pace: number, seconds?: number): void
}

export interface ChaseLoopOptions extends RandomOptions {
  style: ChaseStyle
  pace: number
}
export interface PulseOptions extends ChaseLoopOptions {
  farBpm: number
  nearBpm: number
}
export interface ChaseShotOptions extends FiniteOptions, RandomOptions {
  style: ChaseStyle
}

const clampPace = (pace: number) => (Number.isFinite(pace) ? Math.min(1, Math.max(0, pace)) : 0)
const mix = (from: number, to: number, pace: number) => from + (to - from) * clampPace(pace)
const semitones = (steps: number) => 2 ** (steps / 12)

// --- Pieces ---

/** A drum: a low note that falls. */
function thud(graph: SoundGraph, to: AudioNode, time: number, [from, until]: readonly [number, number], level: number, decay: number): void {
  const body = oscillator(graph.ctx, 'sine', from)
  body.frequency.setValueAtTime(from, time)
  body.frequency.exponentialRampToValueAtTime(until, time + Math.min(0.12, decay * 0.6))
  const gain = gainNode(graph.ctx)
  strike(gain.gain, time, level, 0.004, decay)
  chain(body, gain, to)
  graph.play([body], [gain], time, time + decay + 0.02)
}

/** A short burst of filtered noise: a sole, a stone, a jet of steam. */
function burst(graph: SoundGraph, to: AudioNode, time: number, type: BiquadFilterType, pitch: number, level: number, decay: number, q = 1): void {
  const air = noiseSource(graph.ctx)
  const filter = filterNode(graph.ctx, type, pitch, q)
  const gain = gainNode(graph.ctx)
  strike(gain.gain, time, level, 0.003, decay)
  chain(air, filter, gain, to)
  graph.play([air], [filter, gain], time, time + decay + 0.02)
}

/** One bowed or beaten note of the ostinato. */
function note(graph: SoundGraph, to: AudioNode, time: number, type: OscillatorType, pitch: number, level: number, decay: number, detune = 0): void {
  const sources = (detune > 0 ? [-detune, detune] : [0]).map((cents) => {
    const source = oscillator(graph.ctx, type, pitch)
    source.detune.value = cents
    return source
  })
  const gain = gainNode(graph.ctx)
  strike(gain.gain, time, level / sources.length, 0.006, decay)
  sources.forEach((source) => source.connect(gain))
  gain.connect(to)
  graph.play(sources, [gain], time, time + decay + 0.03)
}

/** Air through a throat, a pipe or a crack. */
function gust(
  graph: SoundGraph, to: AudioNode, time: number, [from, until]: readonly [number, number], level: number, length: number,
  { q = 1.4, attack = 0.4, release = 0.45 } = {}
): void {
  const air = noiseSource(graph.ctx)
  const filter = filterNode(graph.ctx, 'bandpass', from, q)
  filter.frequency.setValueAtTime(from, time)
  filter.frequency.exponentialRampToValueAtTime(until, time + length)
  const gain = gainNode(graph.ctx)
  swell(gain.gain, time, level, length, attack, release)
  chain(air, filter, gain, to)
  graph.play([air], [filter, gain], time, time + length)
}

interface Press {
  /** How hard the peaks are pressed into the body. */
  drive: number
  /** The loudest sample: the clipper lets nothing over it. */
  level: number
}

/** The way out of a loop, through a soft clipper. */
function pressed(graph: SoundGraph, { drive, level }: Press): AudioNode {
  const body = softClipper(graph.ctx, drive)
  const output = gainNode(graph.ctx, level)
  chain(body, output, graph.output)
  graph.keep(body, output)
  return body
}

// --- The pulse ---

/** One sixteenth of the beat. `step` counts them from the start. */
type PulseStep = (graph: SoundGraph, to: AudioNode, time: number, options: { step: number; length: number; pace: number; random: () => number }) => void

/** How full the bar is: quarters, then eighths, then every sixteenth. */
const isPlayed = (step: number, pace: number) => step % (pace < 0.25 ? 4 : pace < 0.85 ? 2 : 1) === 0

/** A minor second that never resolves. */
const OSTINATO = [0, 0, 1, 0, 0, 3, 1, 0]

const PULSES: Record<ChaseStyle, PulseStep> = {
  foot: (graph, to, time, { step, length, pace, random }) => {
    const beat = step % 4
    if (beat === 0) thud(graph, to, time, [150, 62], 0.5, 0.17)
    // The heart answers the drum
    if (beat === 1 && pace > 0.25) thud(graph, to, time, [120, 66], 0.28, 0.11)
    if (step % 8 === 4) burst(graph, to, time, 'bandpass', 460, 1.3, 0.1, 1.2)
    if (!isPlayed(step, pace)) return
    const accent = beat === 0 ? 1 : 0.68
    note(graph, to, time, 'sawtooth', 146.8 * semitones(OSTINATO[(step >> 1) % 8]), 0.34 * accent, Math.min(0.17, length * 1.5), 7)
    burst(graph, to, time, 'highpass', between(random, 2600, 3600), 0.06 * accent, 0.035)
  },
  vehicle: (graph, to, time, { step, length, pace, random }) => {
    const beat = step % 4
    if (beat === 0) thud(graph, to, time, [104, 52], 0.4, 0.13)
    // Four pistons, never two alike
    if (isPlayed(step, pace + 0.3)) burst(graph, to, time, 'bandpass', [330, 450, 370, 520][beat], beat === 0 ? 1.7 : 1.15, Math.min(0.08, length * 0.8), 1.6)
    if (step % 8 === 4) {
      // A loose plate on the bodywork
      for (const [ratio, level] of [[1, 0.24], [1.51, 0.17], [2.76, 0.1]] as const) note(graph, to, time, 'triangle', 410 * ratio, level, 0.16)
      burst(graph, to, time, 'bandpass', between(random, 1500, 2100), 0.5, 0.05, 2)
    }
    if (isPlayed(step, pace)) note(graph, to, time, 'square', 110 * semitones(OSTINATO[(step >> 2) % 8]), 0.2, Math.min(0.14, length * 1.3), 5)
  },
  underground: (graph, to, time, { step, length, pace, random }) => {
    const beat = step % 4
    if (step % 8 === 0) thud(graph, to, time, [92, 42], 0.62, 0.3)
    else if (step % 8 === 6 || (beat === 0 && pace > 0.25)) thud(graph, to, time, [112, 54], 0.4, 0.2)
    if (step % 8 === 4 || (isPlayed(step, pace) && beat !== 0)) {
      // The stone answers each blow from farther down the tunnel
      const pitch = between(random, 700, 1300)
      burst(graph, to, time, 'bandpass', pitch, 1.5, 0.05, 3)
      burst(graph, to, time + length * 1.5, 'bandpass', pitch * 0.7, 0.7, 0.08, 3)
      burst(graph, to, time + length * 3, 'bandpass', pitch * 0.5, 0.4, 0.12, 3)
    }
    if (step % 16 === 0) note(graph, to, time, 'triangle', 98, 0.26, length * 12, 9)
  },
  cosmic: (graph, to, time, { step, length, pace, random }) => {
    // Seven: the foot never falls where it is expected
    const place = step % 7
    if (place === 0 || place === 3) thud(graph, to, time, [place === 0 ? 78 : 92, 38], place === 0 ? 0.5 : 0.34, 0.26)
    if (place === 5) thud(graph, to, time, [58, 104], 0.3, 0.2)
    if (isPlayed(step, pace)) {
      const pitch = 116.5 * semitones(pick(random, [0, 1, 6, 6.5]))
      note(graph, to, time, 'sawtooth', pitch * 2, 0.3, Math.min(0.2, length * 1.8), 22)
    }
    if (place === 0) gust(graph, to, time, [500, 1700], 1, length * 3, { q: 5, attack: 0.9, release: 0.08 })
  }
}

/** Each place as loud as the others, whatever its bodies are. */
const PULSE_PRESS: Record<ChaseStyle, Press> = {
  foot: { drive: 4.6, level: 0.45 },
  vehicle: { drive: 5, level: 0.45 },
  underground: { drive: 3, level: 0.45 },
  cosmic: { drive: 3.4, level: 0.45 }
}

/** The drive of the chase. The tempo and the notes in each beat grow with the pace. */
export function startChasePulse(
  ctx: BaseAudioContext, destination: AudioNode, { style, pace, farBpm, nearBpm, random = Math.random }: PulseOptions
): PacedHandle {
  const graph = new SoundGraph(ctx, destination, 0.05)
  const body = pressed(graph, PULSE_PRESS[style])
  const tempo = createTempo(mix(farBpm, nearBpm, pace))
  let current = clampPace(pace)
  let step = 0
  const schedule = graph.schedule(graph.startTime + 0.03, (time) => {
    const length = 15 / tempo.bpmAt(time)
    PULSES[style](graph, body, time, { step, length, pace: current, random })
    step++
    return time + length
  })
  return {
    stop: (fadeSeconds) => graph.stop(fadeSeconds),
    setPace(next, seconds = 0) {
      schedule.redo(ctx.currentTime + REACTION, (first, count) => {
        step -= count
        current = clampPace(next)
        tempo.rampTo(mix(farBpm, nearBpm, current), first, seconds)
      })
    }
  }
}

// --- Who hunts ---

interface Hunter {
  /** Schedules what repeats, and returns the seconds until the next time. */
  step: (time: number, pace: number, count: number) => number
  setPace?: (pace: number, seconds: number) => void
}

function glide(param: AudioParam, value: number, ctx: BaseAudioContext, seconds: number): void {
  const now = ctx.currentTime
  param.cancelScheduledValues(now)
  param.setValueAtTime(param.value, now)
  param.linearRampToValueAtTime(value, now + Math.max(0.02, seconds))
}

const HUNTER_PRESS: Record<ChaseStyle, Press> = {
  foot: { drive: 3.6, level: 0.36 },
  vehicle: { drive: 1.4, level: 0.36 },
  underground: { drive: 3, level: 0.36 },
  cosmic: { drive: 3.4, level: 0.36 }
}

const HUNTERS: Record<ChaseStyle, (graph: SoundGraph, to: AudioNode, random: () => number, pace: number) => Hunter> = {
  /** Boots that are heavier than those of who runs, and a breath between them. */
  foot: (graph, to, random) => ({
    step(time, pace, count) {
      const weight = between(random, 0.85, 1)
      thud(graph, to, time, [138, 58], 0.5 * weight, 0.15)
      burst(graph, to, time, 'bandpass', between(random, 520, 760), 1.9 * weight, 0.08)
      burst(graph, to, time + 0.05, 'bandpass', between(random, 1300, 2100), 0.6 * weight, 0.09)
      const interval = mix(0.54, 0.3, pace)
      if (count % 4 === 0) gust(graph, to, time + 0.04, [700, 1500], 0.75, interval * 1.6, { q: 2 })
      if (count % 4 === 2) gust(graph, to, time + 0.04, [1050, 380], 0.95, interval * 1.8, { q: 1.3, attack: 0.15, release: 0.7 })
      return interval * between(random, 0.95, 1.05)
    }
  }),

  /** An engine of the twenties, that misses now and then, and the wind of the road. */
  vehicle: (graph, to, random, first) => {
    const { ctx } = graph
    const revs = (pace: number) => mix(41, 72, pace)
    const block = filterNode(ctx, 'lowpass', 760, 1.1)
    const cylinders = gainNode(ctx, 0.55)
    const engine = gainNode(ctx, 0.3)
    const crank = [oscillator(ctx, 'sawtooth', revs(first)), oscillator(ctx, 'square', revs(first) * 1.503)]
    // The explosions are heard one by one
    const firing = oscillator(ctx, 'sine', revs(first) / 3)
    const depth = gainNode(ctx, 0.42)
    firing.connect(depth).connect(cylinders.gain)
    crank.forEach((source) => source.connect(block))
    chain(block, cylinders, engine, to)
    graph.play([...crank, firing], [block, cylinders, engine, depth], graph.startTime)
    const wind = noiseSource(ctx)
    const windFilter = filterNode(ctx, 'bandpass', 640, 0.8)
    const windLevel = gainNode(ctx, mix(0.4, 0.9, first))
    chain(wind, windFilter, windLevel, to)
    graph.play([wind], [windFilter, windLevel], graph.startTime)
    graph.modulate(windFilter.frequency, 0.23, 210)
    return {
      step(time, pace) {
        if (random() < 0.3) {
          burst(graph, to, time, 'lowpass', 1900, 0.6, 0.12)
          thud(graph, to, time, [190, 80], 0.3, 0.12)
        } else {
          burst(graph, to, time, 'bandpass', between(random, 900, 1300), 0.6, 0.05, 2)
        }
        return mix(1.7, 0.8, pace) * between(random, 0.7, 1.3)
      },
      setPace(pace, seconds) {
        glide(crank[0].frequency, revs(pace), ctx, seconds)
        glide(crank[1].frequency, revs(pace) * 1.503, ctx, seconds)
        glide(firing.frequency, revs(pace) / 3, ctx, seconds)
        glide(windLevel.gain, mix(0.4, 0.9, pace), ctx, seconds)
      }
    }
  },

  /** The earth moves behind them, and the ceiling comes down in pieces. */
  underground: (graph, to, random) => {
    const { ctx } = graph
    const earth = noiseSource(ctx)
    const deep = filterNode(ctx, 'lowpass', 190, 1.3)
    const rumble = gainNode(ctx, 0.7)
    chain(earth, deep, rumble, to)
    graph.play([earth], [deep, rumble], graph.startTime)
    graph.modulate(rumble.gain, 0.37, 0.24)
    return {
      step(time, pace) {
        thud(graph, to, time, [86, 38], between(random, 0.4, 0.55), 0.42)
        burst(graph, to, time, 'lowpass', 520, 0.8, 0.3)
        const stones = Math.floor(between(random, 2, 4 + pace * 4))
        for (let i = 0; i < stones; i++) {
          burst(graph, to, time + between(random, 0.1, 0.7), 'bandpass', between(random, 500, 1900), between(random, 0.6, 1.5), 0.07, 3)
        }
        return mix(1.35, 0.58, pace) * between(random, 0.85, 1.15)
      }
    }
  },

  /** Something wet is dragged, and a swarm hums that is not made of insects. */
  cosmic: (graph, to, random) => {
    const { ctx } = graph
    const swarm = filterNode(ctx, 'bandpass', 520, 1.6)
    const level = gainNode(ctx, 0.17)
    const voices = [87.3, 92.5, 123.5, 130.1, 184.3].map((pitch) => oscillator(ctx, 'sawtooth', pitch))
    voices.forEach((voice) => voice.connect(swarm))
    chain(swarm, level, to)
    graph.play(voices, [swarm, level], graph.startTime)
    graph.modulate(swarm.frequency, 0.31, 240)
    graph.modulate(level.gain, 5.3, 0.06)
    voices.forEach((voice, i) => graph.modulate(voice.detune, 0.11 + i * 0.07, 38))
    return {
      step(time, pace, count) {
        const length = mix(1.25, 0.6, pace) * between(random, 0.8, 1.2)
        gust(graph, to, time, count % 2 ? [260, 900] : [980, 210], 0.62, length, { q: 2.6, attack: 0.55, release: 0.2 })
        thud(graph, to, time + length * 0.9, [72, 40], 0.34, 0.3)
        return length * between(random, 1.02, 1.3)
      }
    }
  }
}

/** Who comes behind, or who runs ahead when the investigators hunt. */
export function startChasePursuer(ctx: BaseAudioContext, destination: AudioNode, { style, pace, random = Math.random }: ChaseLoopOptions): PacedHandle {
  const graph = new SoundGraph(ctx, destination, 0.3)
  let current = clampPace(pace)
  const hunter = HUNTERS[style](graph, pressed(graph, HUNTER_PRESS[style]), random, current)
  let count = 0
  const schedule = graph.schedule(graph.startTime + 0.05, (time) => time + hunter.step(time, current, count++))
  return {
    stop: (fadeSeconds) => graph.stop(fadeSeconds),
    setPace(next, seconds = 0) {
      schedule.redo(ctx.currentTime + REACTION, (_, undone) => {
        count -= undone
        current = clampPace(next)
      })
      hunter.setPace?.(current, seconds)
    }
  }
}

// --- What happens on the way ---

function shot(ctx: BaseAudioContext, destination: AudioNode, onEnded: (() => void) | undefined, drive: number, level: number) {
  const graph = new SoundGraph(ctx, destination, CLICK_FREE)
  graph.endWithLastVoice(onEnded)
  const crush = softClipper(ctx, drive)
  const output = gainNode(ctx, level)
  chain(crush, output, graph.output)
  graph.keep(crush, output)
  return { graph, to: crush, start: graph.startTime + LEAD }
}

/** A stumble, a skid, a fall of stones, or a step that lands nowhere. */
export function playObstacleCrash(ctx: BaseAudioContext, destination: AudioNode, { style, onEnded, random = Math.random }: ChaseShotOptions): SoundHandle {
  const { graph, to, start } = shot(ctx, destination, onEnded, 1.8, 0.6)
  const hit = start + (style === 'vehicle' ? 0.34 : 0.02)
  if (style === 'vehicle') {
    // The tyres go first. Low enough not to be shrill
    for (const pitch of [620, 655, 890]) {
      const tyre = oscillator(ctx, 'sawtooth', pitch)
      tyre.frequency.setValueAtTime(pitch * 1.12, start)
      tyre.frequency.linearRampToValueAtTime(pitch * 0.86, hit + 0.1)
      const filter = filterNode(ctx, 'bandpass', 1100, 2.4)
      const gain = gainNode(ctx)
      swell(gain.gain, start, 0.16, hit + 0.1 - start, 0.2, 0.3)
      chain(tyre, filter, gain, to)
      graph.play([tyre], [filter, gain], start, hit + 0.1)
    }
    gust(graph, to, start, [1500, 900], 0.34, hit + 0.12 - start, { q: 2, attack: 0.15 })
  }
  thud(graph, to, hit, style === 'cosmic' ? [190, 26] : [150, 38], 0.95, style === 'underground' ? 1.1 : 0.7)
  burst(graph, to, hit, 'lowpass', style === 'foot' ? 1500 : 3200, 0.8, 0.34)
  switch (style) {
    case 'foot':
      // The knee, the hands, and the gravel
      thud(graph, to, hit + 0.17, [120, 52], 0.55, 0.24)
      for (let i = 0; i < 7; i++) burst(graph, to, hit + 0.1 + random() ** 1.6 * 0.6, 'bandpass', between(random, 1100, 2800), between(random, 0.12, 0.34), 0.07, 1.5)
      gust(graph, to, hit + 0.12, [900, 350], 0.3, 0.42, { q: 2, attack: 0.1, release: 0.7 })
      break
    case 'vehicle':
      for (const [ratio, level] of [[1, 0.2], [1.47, 0.17], [2.09, 0.13], [3.4, 0.07]] as const) note(graph, to, hit, 'triangle', 236 * ratio, level, 1.1 / ratio + 0.2, 8)
      for (let i = 0; i < 6; i++) burst(graph, to, hit + 0.12 + random() * 0.7, 'bandpass', between(random, 1700, 3400), between(random, 0.08, 0.22), 0.06, 4)
      break
    case 'underground':
      for (let i = 0; i < 14; i++) {
        const time = hit + 0.06 + random() ** 1.4 * 1.2
        burst(graph, to, time, 'bandpass', between(random, 260, 1500), between(random, 0.18, 0.46), 0.1, 2)
        if (i % 4 === 0) thud(graph, to, time, [96, 42], 0.4, 0.26)
      }
      break
    case 'cosmic':
      for (const pitch of [207.7, 220, 311.1, 329.6]) {
        const voice = oscillator(ctx, 'sawtooth', pitch)
        voice.frequency.setValueAtTime(pitch * 1.5, hit)
        voice.frequency.exponentialRampToValueAtTime(pitch * 0.4, hit + 1.3)
        const filter = filterNode(ctx, 'lowpass', 1500, 1)
        const gain = gainNode(ctx)
        strike(gain.gain, hit, 0.14, 0.01, 1.3)
        chain(voice, filter, gain, to)
        graph.play([voice], [filter, gain], hit, hit + 1.35)
      }
      gust(graph, to, hit + 0.1, [1600, 180], 0.34, 1.1, { q: 4, attack: 0.1, release: 0.8 })
  }
  return graph
}

/** A leap: air that opens, and two notes that rise. It is short, so that the music never stops. */
export function playManeuverSurge(ctx: BaseAudioContext, destination: AudioNode, { style, onEnded, random = Math.random }: ChaseShotOptions): SoundHandle {
  const { graph, to, start } = shot(ctx, destination, onEnded, 3.4, 0.48)
  const root = { foot: 146.8, vehicle: 110, underground: 98, cosmic: 116.5 }[style]
  const land = start + 0.3
  gust(graph, to, start, style === 'underground' ? [240, 1300] : [420, 2600], 0.6, 0.42, { q: 1.1, attack: 0.72, release: 0.24 })
  thud(graph, to, start, [70, 130], 0.4, 0.2)
  // An open fifth over the ostinato, except where nothing is consonant
  const leap = style === 'cosmic' ? 6 : 7
  note(graph, to, start + 0.12, 'sawtooth', root * semitones(leap), 0.24, 0.3, 6)
  note(graph, to, land, 'sawtooth', root * 2, 0.32, 0.75, 6)
  note(graph, to, land, 'triangle', root * 2 * semitones(leap), 0.24, 0.85, 4)
  thud(graph, to, land, [128, 58], 0.5, 0.26)
  if (style === 'vehicle') burst(graph, to, land, 'lowpass', 1700, 0.4, 0.16)
  else burst(graph, to, land, 'bandpass', between(random, 800, 1400), 0.34, 0.09)
  return graph
}

export interface ReliefOptions extends FiniteOptions {
  seconds?: number
}

/** They got away: one long breath out, and a chord that opens as it dissolves. */
export function playEscapeRelief(ctx: BaseAudioContext, destination: AudioNode, { onEnded, seconds = 6 }: ReliefOptions = {}): SoundHandle {
  const { graph, to, start } = shot(ctx, destination, onEnded, 1.1, 0.6)
  const end = start + seconds
  gust(graph, to, start, [560, 1500], 0.18, 0.5, { q: 2, attack: 0.8, release: 0.15 })
  gust(graph, to, start + 0.52, [1250, 300], 0.42, Math.min(2.6, seconds * 0.5), { q: 1.1, attack: 0.12, release: 0.8 })
  // From the minor of the ostinato to its major, one voice at a time
  const warmth = filterNode(ctx, 'lowpass', 1500)
  warmth.frequency.setValueAtTime(500, start)
  warmth.frequency.linearRampToValueAtTime(1900, start + 1.6)
  warmth.frequency.linearRampToValueAtTime(320, end)
  warmth.connect(to)
  graph.keep(warmth)
  ;[73.4, 146.8, 220, 293.7, 370, 440].forEach((pitch, i) => {
    const time = start + 0.3 + i * 0.16
    note(graph, warmth, time, i === 0 ? 'sine' : 'triangle', pitch, 0.34 / (1 + i * 0.2), Math.max(0.5, end - time - 0.05), 4)
  })
  return graph
}

/** Caught: something closes, and the weight falls after it. */
export function playCaughtImpact(ctx: BaseAudioContext, destination: AudioNode, { onEnded }: FiniteOptions = {}): SoundHandle {
  let left = 2
  const end = () => {
    left--
    if (left === 0) onEnded?.()
  }
  const blow = playImpact(ctx, destination, { level: 0.5, onEnded: end })
  const { graph, to, start } = shot(ctx, destination, end, 3, 0.28)
  thud(graph, to, start, [96, 27], 1, 1.8)
  burst(graph, to, start + 0.02, 'bandpass', 520, 0.9, 0.2)
  // The second blow is the floor
  thud(graph, to, start + 0.42, [74, 30], 0.8, 1.2)
  burst(graph, to, start + 0.42, 'lowpass', 500, 0.6, 0.5)
  gust(graph, to, start + 0.6, [700, 160], 0.34, 1.9, { q: 1.2, attack: 0.1, release: 0.85 })
  return {
    stop(fadeSeconds) {
      blow.stop(fadeSeconds)
      graph.stop(fadeSeconds)
    }
  }
}
