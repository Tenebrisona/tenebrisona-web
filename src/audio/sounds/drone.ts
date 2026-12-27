import { SoundGraph, chain, filterNode, gainNode, noiseSource, oscillator } from './noise'
import type { SoundHandle } from './types'

const FADE_IN = 1.5
const PITCH = 38
/** Under the encounter, which adds a heart to it, and over the room of level 1. */
const LEVEL = 0.3

export interface DroneOptions {
  /** Lowest note, in Hz. The others keep their distance from it. */
  pitch?: number
}

// Pairs a fraction of a hertz apart beat slowly against each other
const LOW: readonly [number, number][] = [
  [38, 0.17],
  [38.37, 0.15],
  [56.6, 0.08],
  [57.13, 0.07]
]

// Heard on small speakers, which drop everything below 100 Hz. The near-tritone keeps it uneasy.
const UPPER: readonly [number, number, number][] = [
  [114.1, 0.05, 1 / 19],
  [161.3, 0.04, 1 / 31],
  [162.2, 0.035, 1 / 43],
  [228.7, 0.022, 1 / 27]
]

export function startDrone(ctx: BaseAudioContext, destination: AudioNode, { pitch = PITCH }: DroneOptions = {}): SoundHandle {
  const ratio = pitch / PITCH
  const graph = new SoundGraph(ctx, destination, FADE_IN)
  const body = gainNode(ctx, LEVEL)
  body.connect(graph.output)
  graph.keep(body)
  // Periods with no short common multiple, so the movement never seems to loop
  graph.modulate(body.gain, 1 / 23, LEVEL * 0.15)
  graph.modulate(body.gain, 1 / 37, LEVEL * 0.1)

  for (const [frequency, level] of LOW) {
    const source = oscillator(ctx, 'sine', frequency * ratio)
    const gain = gainNode(ctx, level)
    chain(source, gain, body)
    graph.play([source], [gain], graph.startTime)
  }

  for (const [frequency, level, rate] of UPPER) {
    const source = oscillator(ctx, 'sine', frequency * ratio)
    const gain = gainNode(ctx, level)
    chain(source, gain, body)
    graph.play([source], [gain], graph.startTime)
    graph.modulate(gain.gain, rate, level * 0.8)
  }

  const growl = oscillator(ctx, 'sawtooth', 38.11 * ratio)
  const growlFilter = filterNode(ctx, 'lowpass', 190 * ratio, 2)
  const growlGain = gainNode(ctx, 0.09)
  chain(growl, growlFilter, growlGain, body)
  graph.play([growl], [growlFilter, growlGain], graph.startTime)
  graph.modulate(growlFilter.frequency, 1 / 29, 60 * ratio)
  graph.modulate(growlFilter.frequency, 1 / 47, 45 * ratio)

  const air = noiseSource(ctx)
  const airFilter = filterNode(ctx, 'bandpass', 170, 1.5)
  const airGain = gainNode(ctx, 0.12)
  chain(air, airFilter, airGain, body)
  graph.play([air], [airFilter, airGain], graph.startTime)
  graph.modulate(airFilter.frequency, 1 / 41, 50)

  return graph
}
