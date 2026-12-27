import { SoundGraph, chain, filterNode, gainNode, noiseSource, oscillator, softClipper, strike, swell } from './noise'
import type { SoundHandle } from './types'

const MIN_BPM = 20
const MAX_BPM = 240
const BEATS_PER_BREATH = 3

export interface HeartbeatOptions {
  bpm: number
  /** Distortion, from 0 (clean) to 1. */
  drive?: number
  /** Adds panting that follows the heart rate. */
  breath?: boolean
  /** Linear gain of the strokes, without the panting. */
  level?: number
  /** Linear gain of the panting. */
  breathLevel?: number
}

export interface HeartbeatHandle extends SoundHandle {
  /** Changes the rate from the next beat not scheduled yet, over `seconds`. */
  setRate(bpm: number, seconds?: number): void
}

export interface Tempo {
  bpmAt(time: number): number
  rampTo(bpm: number, start: number, seconds: number): void
}

export function clampBpm(bpm: number): number {
  return Number.isFinite(bpm) ? Math.min(MAX_BPM, Math.max(MIN_BPM, bpm)) : 60
}

export function createTempo(initial: number): Tempo {
  let from = clampBpm(initial)
  let to = from
  let start = 0
  let length = 0
  const bpmAt = (time: number) => {
    if (time >= start + length) return to
    if (time <= start) return from
    return from + ((to - from) * (time - start)) / length
  }
  return {
    bpmAt,
    rampTo(bpm, at, seconds) {
      from = bpmAt(at)
      to = clampBpm(bpm)
      start = at
      length = Math.max(0, seconds)
    }
  }
}

/** Gap between the two strokes. It shrinks less than the beat does, as in a real heart. */
export function strokeGap(period: number): number {
  return Math.min(0.32, 0.12 + period * 0.18, period * 0.42)
}

export function startHeartbeat(
  ctx: BaseAudioContext,
  destination: AudioNode,
  { bpm, drive = 0, breath = false, level = 1, breathLevel = 1 }: HeartbeatOptions
): HeartbeatHandle {
  const graph = new SoundGraph(ctx, destination, 0.02)
  // A clipped wave stays near its peak, so it needs more room
  const chest = gainNode(ctx, (drive > 0 ? 0.58 : 0.75) * level)
  chest.connect(graph.output)
  const strokes = gainNode(ctx, 1)
  graph.keep(chest, strokes)
  if (drive > 0) {
    const shaper = softClipper(ctx, 1 + Math.min(1, drive) * 9)
    chain(strokes, shaper, chest)
    graph.keep(shaper)
  } else {
    strokes.connect(chest)
  }

  const tempo = createTempo(bpm)
  let beat = 0
  const schedule = graph.schedule(graph.startTime + 0.03, (time) => {
    const period = 60 / tempo.bpmAt(time)
    const decay = Math.min(0.26, period * 0.4)
    stroke(graph, strokes, time, 0.8, 72, decay)
    stroke(graph, strokes, time + strokeGap(period), 0.58, 80, decay * 0.8)
    if (breath && beat % BEATS_PER_BREATH === 0) {
      const cycle = period * BEATS_PER_BREATH
      breathe(graph, time + cycle * 0.04, cycle * 0.36, 'in', breathLevel)
      breathe(graph, time + cycle * 0.46, cycle * 0.48, 'out', breathLevel)
    }
    beat++
    return time + period
  })

  return {
    stop: (fadeSeconds) => graph.stop(fadeSeconds),
    setRate: (next, seconds = 0) => tempo.rampTo(next, schedule.nextTime(), seconds)
  }
}

function stroke(graph: SoundGraph, target: AudioNode, time: number, level: number, pitch: number, decay: number): void {
  const { ctx } = graph
  const thump = oscillator(ctx, 'sine', pitch)
  thump.frequency.setValueAtTime(pitch, time)
  thump.frequency.exponentialRampToValueAtTime(45, time + 0.11)
  const thumpGain = gainNode(ctx)
  strike(thumpGain.gain, time, level, 0.006, decay)
  chain(thump, thumpGain, target)

  // The valve closing: the part small speakers can reproduce
  const valve = noiseSource(ctx)
  const valveFilter = filterNode(ctx, 'bandpass', 190, 1.2)
  const valveGain = gainNode(ctx)
  strike(valveGain.gain, time, level * 1.3, 0.004, 0.06)
  chain(valve, valveFilter, valveGain, target)

  graph.play([thump, valve], [thumpGain, valveFilter, valveGain], time, time + decay + 0.07)
}

function breathe(graph: SoundGraph, time: number, length: number, direction: 'in' | 'out', loudness: number): void {
  const { ctx } = graph
  const inward = direction === 'in'
  const air = noiseSource(ctx)
  const throat = filterNode(ctx, 'bandpass', 1000, inward ? 2.2 : 1.3)
  const mouth = filterNode(ctx, 'lowpass', inward ? 5200 : 2600)
  const level = gainNode(ctx)
  throat.frequency.setValueAtTime(inward ? 1500 : 1050, time)
  throat.frequency.exponentialRampToValueAtTime(inward ? 2500 : 520, time + length)
  swell(level.gain, time, (inward ? 0.22 : 0.3) * loudness, length, inward ? 0.6 : 0.15, inward ? 0.2 : 0.7)
  chain(air, throat, mouth, level, graph.output)
  graph.play([air], [throat, mouth, level], time, time + length)
}
