import { SoundGraph, chain, filterNode, gainNode, noiseSource, oscillator } from './noise'
import type { SoundHandle } from './types'

const MAINS_HZ = 60
const RINGING_HZ = 6730

export interface HumOptions {
  /** In Hz. */
  pitch?: number
}

/** The electric floor of an empty room: felt more than heard, peaking near 0.025. */
export function startResidualHum(ctx: BaseAudioContext, destination: AudioNode, { pitch = MAINS_HZ }: HumOptions = {}): SoundHandle {
  const graph = new SoundGraph(ctx, destination, 1)
  tones(graph, [
    [59.8, 0.008],
    [119.7, 0.007],
    [120.1, 0.004],
    [179.3, 0.002]
  ], pitch / MAINS_HZ)
  const air = noiseSource(ctx)
  const filter = filterNode(ctx, 'lowpass', 300)
  const gain = gainNode(ctx, 0.02)
  chain(air, filter, gain, graph.output)
  graph.play([air], [filter, gain], graph.startTime)
  return graph
}

/** Ringing ears. The levels add up to 0.1, so the peak can never pass the safe limit of 0.12. */
export function startTinnitus(ctx: BaseAudioContext, destination: AudioNode, { pitch = RINGING_HZ }: HumOptions = {}): SoundHandle {
  const graph = new SoundGraph(ctx, destination, 0.8)
  tones(graph, [
    [6730, 0.045],
    [6730.6, 0.035],
    [7615, 0.012],
    [7616.1, 0.008]
  ], pitch / RINGING_HZ)
  return graph
}

function tones(graph: SoundGraph, partials: readonly [frequency: number, level: number][], ratio: number): void {
  for (const [frequency, level] of partials) {
    const source = oscillator(graph.ctx, 'sine', frequency * ratio)
    const gain = gainNode(graph.ctx, level)
    chain(source, gain, graph.output)
    graph.play([source], [gain], graph.startTime)
  }
}
