import {
  SoundGraph,
  between,
  chain,
  filterNode,
  formantBank,
  gainNode,
  noiseSource,
  oscillator,
  pick,
  softClipper,
  strike,
  swell,
  type Vowel
} from './noise'
import type { FiniteOptions, RandomOptions, SoundHandle } from './types'

const CLICK_FREE = 0.003
const LEAD = 0.005

function finiteGraph(ctx: BaseAudioContext, destination: AudioNode, onEnded?: () => void): SoundGraph {
  const graph = new SoundGraph(ctx, destination, CLICK_FREE)
  graph.endWithLastVoice(onEnded)
  return graph
}

export interface LevelOptions extends FiniteOptions {
  /** Linear gain. */
  level?: number
}

export interface ChordOptions extends FiniteOptions {
  seconds?: number
  /** Semitones up or down. */
  transpose?: number
}

/** A warm open chord that blooms and fades. */
export function playReliefChord(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { onEnded, seconds = 5, transpose = 0 }: ChordOptions = {}
): SoundHandle {
  const graph = finiteGraph(ctx, destination, onEnded)
  const warmth = filterNode(ctx, 'lowpass', 900)
  const start = graph.startTime + LEAD
  const end = start + seconds
  warmth.frequency.setValueAtTime(700, start)
  warmth.frequency.linearRampToValueAtTime(2200, start + 1.4)
  warmth.frequency.linearRampToValueAtTime(600, end)
  warmth.connect(graph.output)
  graph.keep(warmth)

  // D major with an added ninth
  const notes = [146.83, 220, 293.66, 369.99, 440, 659.26]
  const ratio = 2 ** (transpose / 12)
  notes.forEach((frequency, i) => {
    const time = start + i * 0.09
    const level = gainNode(ctx)
    strike(level.gain, time, 0.22 / (1 + i * 0.18), 0.5, end - time - 0.5)
    const pair = [-3, 3].map((cents) => {
      const source = oscillator(ctx, 'triangle', frequency * ratio)
      source.detune.value = cents
      source.connect(level)
      return source
    })
    level.connect(warmth)
    graph.play(pair, [level], time, end)
  })
  return graph
}

/** A violent hit: a burst, a falling sub and a screaming cluster. */
export function playImpact(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { onEnded, level = 1 }: LevelOptions = {}
): SoundHandle {
  const graph = finiteGraph(ctx, destination, onEnded)
  const start = graph.startTime + LEAD
  const crush = softClipper(ctx, 2.5)
  const mix = gainNode(ctx, 0.7 * level)
  chain(crush, mix, graph.output)
  graph.keep(crush, mix)

  const sub = oscillator(ctx, 'sine', 130)
  sub.frequency.setValueAtTime(130, start)
  sub.frequency.exponentialRampToValueAtTime(34, start + 0.45)
  const subGain = gainNode(ctx)
  strike(subGain.gain, start, 0.7, 0.003, 2.4)
  chain(sub, subGain, crush)
  graph.play([sub], [subGain], start, start + 2.45)

  const burst = noiseSource(ctx)
  const burstFilter = filterNode(ctx, 'lowpass', 9000)
  burstFilter.frequency.setValueAtTime(9000, start)
  burstFilter.frequency.exponentialRampToValueAtTime(250, start + 0.9)
  const burstGain = gainNode(ctx)
  strike(burstGain.gain, start, 0.8, 0.002, 1)
  chain(burst, burstFilter, burstGain, crush)
  graph.play([burst], [burstFilter, burstGain], start, start + 1.05)

  // Semitone clashes read as a scream
  const cluster = [311, 329.6, 440, 466.2, 622.3, 932].map((frequency) => oscillator(ctx, 'sawtooth', frequency))
  const clusterFilter = filterNode(ctx, 'lowpass', 5000, 1.5)
  clusterFilter.frequency.setValueAtTime(5000, start)
  clusterFilter.frequency.exponentialRampToValueAtTime(400, start + 1.6)
  const clusterGain = gainNode(ctx)
  strike(clusterGain.gain, start, 0.12, 0.004, 1.8)
  for (const source of cluster) {
    source.detune.setValueAtTime(0, start)
    source.detune.linearRampToValueAtTime(-90, start + 1.8)
    source.connect(clusterFilter)
  }
  chain(clusterFilter, clusterGain, crush)
  graph.play(cluster, [clusterFilter, clusterGain], start, start + 1.85)
  return graph
}

// Ratio, level and decay in seconds. The minor third (1.2) gives a church bell its mournful tone.
const BELL: readonly [number, number, number][] = [
  [0.5, 0.17, 6.9],
  [1, 0.15, 5.6],
  [1.003, 0.08, 5.6],
  [1.2, 0.13, 4.6],
  [1.5, 0.05, 3.2],
  [2, 0.12, 3],
  [2.006, 0.05, 3],
  [2.67, 0.05, 1.8],
  [3.01, 0.05, 1.4],
  [4.17, 0.04, 0.9],
  [5.43, 0.03, 0.5]
]

export function playFuneralBell(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { onEnded, level = 1 }: LevelOptions = {}
): SoundHandle {
  const graph = finiteGraph(ctx, destination, onEnded)
  const start = graph.startTime + LEAD
  for (const [ratio, amount, decay] of BELL) {
    const partial = oscillator(ctx, 'sine', 174.6 * ratio)
    const gain = gainNode(ctx)
    strike(gain.gain, start, amount * level, 0.004, decay)
    chain(partial, gain, graph.output)
    graph.play([partial], [gain], start, start + decay + 0.02)
  }
  const clapper = noiseSource(ctx)
  const filter = filterNode(ctx, 'bandpass', 1300, 1.2)
  const gain = gainNode(ctx)
  strike(gain.gain, start, 0.3 * level, 0.002, 0.05)
  chain(clapper, filter, gain, graph.output)
  graph.play([clapper], [filter, gain], start, start + 0.08)
  return graph
}

export function playGlassShard(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { onEnded, random = Math.random }: FiniteOptions & RandomOptions = {}
): SoundHandle {
  const graph = finiteGraph(ctx, destination, onEnded)
  const start = graph.startTime + LEAD

  const crack = noiseSource(ctx)
  const crackFilter = filterNode(ctx, 'highpass', 3200)
  const crackGain = gainNode(ctx)
  strike(crackGain.gain, start, 0.34, 0.001, 0.13)
  chain(crack, crackFilter, crackGain, graph.output)
  graph.play([crack], [crackFilter, crackGain], start, start + 0.15)

  for (let i = 0; i < 22; i++) {
    // Squaring crowds the pieces near the break and leaves a few falling late
    const time = start + (i < 5 ? 0 : random() ** 2 * 0.95)
    const decay = between(random, 0.08, 0.5)
    const piece = oscillator(ctx, 'sine', between(random, 2400, 9500))
    const gain = gainNode(ctx)
    strike(gain.gain, time, between(random, 0.04, 0.11), 0.001, decay)
    const panner = ctx.createStereoPanner()
    panner.pan.value = between(random, -0.8, 0.8)
    chain(piece, gain, panner, graph.output)
    graph.play([piece], [gain, panner], time, time + decay + 0.01)
  }
  return graph
}

export interface Sob {
  /** Seconds from the start. */
  at: number
  length: number
  pitchFrom: number
  pitchTo: number
  vowel: Vowel
  level: number
}

export interface SobbingOptions extends FiniteOptions, RandomOptions {
  seconds: number
}

const MIN_SOB_SECONDS = 1
const WAIL_VOWELS: readonly Vowel[] = ['o', 'u', 'a']

/** Long falling wails, each followed by short convulsive gasps. */
export function sobPlan(seconds: number, random: () => number): Sob[] {
  const total = sobSeconds(seconds)
  const sobs: Sob[] = []
  let at = 0
  const add = (sob: Omit<Sob, 'at' | 'length'>, length: number, gap: number) => {
    const fitted = Math.min(length, total - at)
    if (fitted >= 0.1) sobs.push({ at, length: fitted, ...sob })
    at += length + gap
  }
  while (total - at >= 0.1) {
    const pitch = between(random, 380, 520)
    const wail = { pitchFrom: pitch, pitchTo: pitch * between(random, 0.6, 0.75), vowel: pick(random, WAIL_VOWELS), level: 1 }
    add(wail, between(random, 0.9, 1.7), between(random, 0.08, 0.16))
    const gasps = Math.floor(between(random, 2, 5))
    for (let i = 0; i < gasps; i++) {
      const gasp = pitch * between(random, 0.85, 1.1)
      const level = between(random, 0.5, 0.75)
      add({ pitchFrom: gasp, pitchTo: gasp * 1.12, vowel: 'a', level }, between(random, 0.12, 0.2), between(random, 0.07, 0.14))
    }
    at += between(random, 0.1, 0.4)
  }
  return sobs
}

function sobSeconds(seconds: number): number {
  return Number.isFinite(seconds) ? Math.max(MIN_SOB_SECONDS, seconds) : MIN_SOB_SECONDS
}

export function playSobbingWind(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { seconds, onEnded, random = Math.random }: SobbingOptions
): SoundHandle {
  const graph = finiteGraph(ctx, destination, onEnded)
  const start = graph.startTime + LEAD
  const total = sobSeconds(seconds)
  const sobs = sobPlan(seconds, random)

  const wind = noiseSource(ctx)
  const windFilter = filterNode(ctx, 'bandpass', 500, 3)
  const windGain = gainNode(ctx)
  windFilter.frequency.setValueAtTime(420, start)
  for (let at = 1.5; at < total; at += 1.5) {
    windFilter.frequency.linearRampToValueAtTime(between(random, 320, 900), start + at)
  }
  swell(windGain.gain, start, 0.4, total, 0.15, 0.25)
  chain(wind, windFilter, windGain, graph.output)
  graph.play([wind], [windFilter, windGain], start, start + total)

  let index = 0
  graph.schedule(start, (time) => {
    const current = sobs[index]
    playSob(graph, time, current)
    index++
    return index < sobs.length ? time + sobs[index].at - current.at : null
  })
  return graph
}

function playSob(graph: SoundGraph, time: number, { length, pitchFrom, pitchTo, vowel, level }: Sob): void {
  const { ctx } = graph
  const end = time + length
  const mouth = formantBank(ctx, { q: 6, levels: [1.35, 0.9, 0.38] })
  mouth.shape(vowel, time, 0)
  if (vowel !== 'u') mouth.shape('u', time + length * 0.5, length * 0.5)
  swell(mouth.output.gain, time, level, length, 0.25, 0.5)
  mouth.output.connect(graph.output)

  const voice = oscillator(ctx, 'sawtooth', pitchFrom)
  voice.frequency.setValueAtTime(pitchFrom * 0.9, time)
  voice.frequency.linearRampToValueAtTime(pitchFrom, time + length * 0.2)
  voice.frequency.exponentialRampToValueAtTime(pitchTo, end)
  const voiceGain = gainNode(ctx, 0.35)
  const tremble = oscillator(ctx, 'sine', 6.3)
  const trembleDepth = gainNode(ctx, 14)
  tremble.connect(trembleDepth).connect(voice.frequency)
  chain(voice, voiceGain, mouth.input)

  const air = noiseSource(ctx)
  const airGain = gainNode(ctx, 0.9)
  chain(air, airGain, mouth.input)

  graph.play([voice, tremble, air], [...mouth.nodes, voiceGain, trembleDepth, airGain], time, end)
}
